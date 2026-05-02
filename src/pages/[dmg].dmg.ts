import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/getCurrentAppEntry";
import { getBinaryFileResponse } from "../utils/s3/getBinaryFileResponse";

export const GET: APIRoute = async ({ params }) => {
  try {
    if (!params.dmg) {
      throw new Error("DMG filename is required");
    }

    const appEntry = await getCurrentAppEntry();

    return await getBinaryFileResponse(appEntry.id, `${params.dmg}.dmg`);
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
