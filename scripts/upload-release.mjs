// Publishes a release made with distribute-macos-app: uploads the new DMG,
// deltas and release notes from the release folder to the R2 bucket, then
// appcast.xml and release-notes.json (last, so the appcast never points at a
// file that isn't there yet), then rebuilds and deploys the site so the
// release notes and home page pick up the new release.
//
//   npm run upload-release [-- path/to/releases]
//
// A file is new when the local appcast references it and the live one does
// not. Pass --dry-run to only list what would be uploaded.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";

const DEFAULT_RELEASES_DIR = path.join(os.homedir(), "Developer", "finbar-releases");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const releasesDir = args.find((arg) => !arg.startsWith("--")) ?? DEFAULT_RELEASES_DIR;
const bucket = fs
  .readFileSync("wrangler.jsonc", "utf-8")
  .match(/"bucket_name":\s*"([^"]+)"/)[1];

const CONTENT_TYPES = {
  ".dmg": "application/x-apple-diskimage",
  ".delta": "application/octet-stream",
  ".html": "text/html; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function wrangler(...wranglerArgs) {
  return execFileSync("npx", ["wrangler", ...wranglerArgs], {
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "inherit"],
  });
}

// File names of every enclosure (DMGs and deltas) in an appcast.
function referencedFiles(appcast) {
  return new Set(
    [...appcast.matchAll(/<enclosure\b[^>]*\burl="([^"]+)"/g)].map(
      ([, url]) => decodeURIComponent(new URL(url).pathname.split("/").pop()),
    ),
  );
}

function upload(filename) {
  const contentType = CONTENT_TYPES[path.extname(filename)] ?? "application/octet-stream";
  console.log(`${dryRun ? "would upload" : "uploading"} ${filename}`);
  if (!dryRun) {
    wrangler("r2", "object", "put", `${bucket}/${filename}`, "--file", path.join(releasesDir, filename), "--content-type", contentType, "--remote");
  }
}

const localAppcast = fs.readFileSync(path.join(releasesDir, "appcast.xml"), "utf-8");
const liveAppcast = wrangler("r2", "object", "get", `${bucket}/appcast.xml`, "--remote", "--pipe");
const live = referencedFiles(liveAppcast);
const newFiles = [...referencedFiles(localAppcast)].filter((file) => !live.has(file));

for (const file of newFiles) {
  if (!fs.existsSync(path.join(releasesDir, file))) {
    throw new Error(`appcast.xml references ${file}, which is not in ${releasesDir}`);
  }
}

// Each new DMG's release notes, written next to it as "<name>.html".
const notes = newFiles
  .filter((file) => file.endsWith(".dmg"))
  .map((file) => file.replace(/\.dmg$/, ".html"))
  .filter((file) => fs.existsSync(path.join(releasesDir, file)));

if (!newFiles.length && localAppcast === liveAppcast) {
  console.log("Nothing new to upload.");
  process.exit(0);
}

for (const file of [...newFiles, ...notes, "release-notes.json", "appcast.xml"]) {
  upload(file);
}

if (!dryRun) {
  execFileSync("npm", ["run", "deploy"], { stdio: "inherit" });
}
