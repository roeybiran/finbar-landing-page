import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/getCurrentAppEntry";
import { getDownloadLinks } from "../utils/s3/getDownloadLinks";
import { getPublicFileURL } from "../utils/s3/getPublicFileURL";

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

      return Response.redirect(getPublicFileURL(appEntry.id, download.filename), 302);
    }

    const [latestDownload] = downloads;

    if (!latestDownload) {
      throw new Error(`No latest DMG found for ${appEntry.id}`);
    }

    return Response.redirect(getPublicFileURL(appEntry.id, latestDownload.filename), 302);
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
