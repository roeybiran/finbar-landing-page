// Photographs the drawings at /drawings into src/assets, in headless Chrome.
// Run it on a Mac, for San Francisco, with the dev server up: npm run images
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const page = process.argv[2] ?? "http://localhost:4321/drawings";
const assets = path.join(import.meta.dirname, "../src/assets");
const SCALE = 3;

const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless",
  "--remote-debugging-port=0",
  "--no-first-run",
  `--user-data-dir=${await mkdtemp(path.join(tmpdir(), "drawings-"))}`,
  "about:blank",
]);

try {
  // Chrome prints the address to connect to.
  const address = await new Promise((resolve, reject) => {
    let log = "";
    chrome.on("error", reject);
    chrome.on("exit", () => reject(new Error(`Chrome quit: ${log}`)));
    chrome.stderr.on("data", (chunk) => {
      log += chunk;
      const match = log.match(/ws:\/\/\S+/);
      if (match) resolve(new URL(match[0]).host);
    });
  });
  const tabs = await (await fetch(`http://${address}/json`)).json();
  const socket = new WebSocket(tabs.find((tab) => tab.type === "page").webSocketDebuggerUrl);
  await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));

  let lastId = 0;
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = ++lastId;
      const onMessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.id !== id) return;
        socket.removeEventListener("message", onMessage);
        if (message.error) reject(new Error(`${method}: ${message.error.message}`));
        else resolve(message.result);
      };
      socket.addEventListener("message", onMessage);
      socket.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception.description);
    return result.value;
  };

  await send("Emulation.setDeviceMetricsOverride", { width: 600, height: 1000, deviceScaleFactor: SCALE, mobile: false });
  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  await send("Page.navigate", { url: page });
  const figures = await evaluate(`new Promise((resolve, reject) => {
    const started = Date.now();
    const check = () => {
      const images = [...document.querySelectorAll("image")].map((image) => {
        const loader = new Image();
        loader.src = image.href.baseVal;
        return loader.decode();
      });
      if (document.documentElement.dataset.ready === undefined) {
        if (Date.now() - started > 20000) reject(new Error("The drawings didn't load"));
        else setTimeout(check, 100);
        return;
      }
      Promise.all([document.fonts.ready, ...images]).then(() =>
        resolve([...document.querySelectorAll("[data-image]")].map((figure) => {
          return { name: figure.dataset.image, schemes: figure.dataset.schemes?.split(" ") };
        })), reject);
    };
    check();
  })`);

  // Saved only once all are taken: the site uses these files, so the dev server
  // reloads its pages, this one too, when they change.
  const images = [];
  for (const scheme of ["light", "dark"]) {
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
    for (const { name, schemes } of figures) {
      if (schemes ? !schemes.includes(scheme) : scheme !== "light") continue;
      // Alone on the page, so Chrome has painted all of it when it's taken.
      const { x, y, width, height } = await evaluate(`new Promise((resolve) => {
        let shown;
        for (const figure of document.querySelectorAll("[data-image]")) {
          figure.hidden = figure.dataset.image !== ${JSON.stringify(name)};
          if (!figure.hidden) shown = figure;
        }
        const { x, y, width, height } = shown.getBoundingClientRect();
        requestAnimationFrame(() => requestAnimationFrame(() => resolve({ x, y, width, height })));
      })`);
      const { data } = await send("Page.captureScreenshot", {
        format: "webp",
        quality: 95,
        clip: { x, y, width, height, scale: 1 },
      });
      images.push({ file: path.join(assets, `${name}${schemes ? `-${scheme}` : ""}.webp`), data });
    }
  }
  socket.close();

  for (const { file, data } of images) {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, Buffer.from(data, "base64"));
    console.log(path.relative(process.cwd(), file));
  }
  console.log("If the dev site shows old ones: stop it, trash .cloudflare/state/v3/cache, start it, and empty the browser cache.");
} finally {
  chrome.kill();
}
