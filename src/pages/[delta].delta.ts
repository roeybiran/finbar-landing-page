import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/getCurrentAppEntry";
import { getPublicFileURL } from "../utils/s3/getPublicFileURL";

export const GET: APIRoute = async ({ params }) => {
  try {
    if (!params.delta) {
      throw new Error("Delta filename is required");
    }

    const appEntry = await getCurrentAppEntry();

    return Response.redirect(getPublicFileURL(appEntry.id, `${params.delta}.delta`), 302);
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
