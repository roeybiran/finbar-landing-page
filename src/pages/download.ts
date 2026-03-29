import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/app";
import { getLatestDMG } from "../utils/s3";

export const GET: APIRoute = async ({ request }) => {
  try {
    const appEntry = await getCurrentAppEntry(request);

    return await getLatestDMG(appEntry.id, appEntry.data.downloadName);
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
