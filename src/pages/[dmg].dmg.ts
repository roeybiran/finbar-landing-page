import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/getCurrentAppEntry";
import { getPublicFileURL } from "../utils/s3/getPublicFileURL";

export const GET: APIRoute = async ({ params }) => {
  try {
    if (!params.dmg) {
      throw new Error("DMG filename is required");
    }

    const appEntry = await getCurrentAppEntry();

    return Response.redirect(getPublicFileURL(appEntry.id, `${params.dmg}.dmg`), 302);
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
