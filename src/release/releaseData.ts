// Release files fetched from the R2 bucket by scripts/fetch-release-data.mjs
// (the `prebuild` script). Read at build time only.
import fs from "node:fs";
import path from "node:path";
import { getDownloads, parseAppcast } from "./appcast";

const DATA_DIR = path.join(process.cwd(), ".release-data");

function readDataFile(filename: string) {
  try {
    return fs.readFileSync(path.join(DATA_DIR, filename), "utf-8");
  } catch {
    throw new Error(
      `Missing .release-data/${filename}. Run \`npm run fetch-release-data\`.`,
    );
  }
}

export function getAppcastItems() {
  return parseAppcast(readDataFile("appcast.xml"));
}

export function getLatestDownload() {
  const [latest] = getDownloads(getAppcastItems());

  if (!latest) {
    throw new Error("No DMG downloads found in appcast.xml");
  }

  return latest;
}

export function getReleaseNotesFile() {
  return readDataFile("release-notes.json");
}
