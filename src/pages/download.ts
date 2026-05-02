import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/getCurrentAppEntry";
import { getDownloadLinks } from "../utils/s3/getDownloadLinks";
import { getBinaryFileResponse } from "../utils/s3/getBinaryFileResponse";

export const GET: APIRoute = async ({ url }) => {
  try {
    const appEntry = await getCurrentAppEntry();
    const version = url.searchParams.get("version");
    const downloads = await getDownloadLinks(appEntry.id);

    if (version) {
      const download = downloads.find((entry) => entry.version === version);

      if (!download) {
        throw new Error(`No DMG found for version ${version}`);
      }

      return await getBinaryFileResponse(
        appEntry.id,
        download.filename,
        `${appEntry.data.downloadName} ${version}.dmg`,
      );
    }

    const [latestDownload] = downloads;

    if (!latestDownload) {
      throw new Error(`No latest DMG found for ${appEntry.id}`);
    }

    return await getBinaryFileResponse(
      appEntry.id,
      latestDownload.filename,
      `${appEntry.data.downloadName}.dmg`,
    );
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
