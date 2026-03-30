import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/app";
import { getDMGForVersion, getLatestDMG } from "../utils/s3";

export const GET: APIRoute = async ({ url }) => {
  try {
    const appEntry = await getCurrentAppEntry();
    const version = url.searchParams.get("version");

    if (version) {
      return await getDMGForVersion(appEntry.id, appEntry.data.downloadName, version);
    }

    return await getLatestDMG(appEntry.id, appEntry.data.downloadName);
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
