// Copies appcast.xml and release-notes.json from the app's R2 bucket into
// .release-data/, where the pages read them at build time.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

// The bucket bound as RELEASES in wrangler.jsonc.
const bucket = fs
  .readFileSync("wrangler.jsonc", "utf-8")
  .match(/"bucket_name":\s*"([^"]+)"/)[1];
const dir = path.join(process.cwd(), ".release-data");
fs.mkdirSync(dir, { recursive: true });

for (const filename of ["appcast.xml", "release-notes.json"]) {
  execFileSync(
    "npx",
    ["wrangler", "r2", "object", "get", `${bucket}/${filename}`, "--remote", "--file", path.join(dir, filename)],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
}

console.log(`fetch-release-data: copied appcast.xml and release-notes.json from ${bucket}`);
