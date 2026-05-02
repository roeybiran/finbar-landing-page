import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/getCurrentAppEntry";
import { getBinaryFileResponse } from "../utils/s3/getBinaryFileResponse";

export const GET: APIRoute = async ({ params }) => {
  try {
    if (!params.delta) {
      throw new Error("Delta filename is required");
    }

    const appEntry = await getCurrentAppEntry();

    return await getBinaryFileResponse(appEntry.id, `${params.delta}.delta`);
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
