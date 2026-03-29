import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/app";
import { getBinaryFile } from "../utils/s3";

export const GET: APIRoute = async ({ params, request }) => {
  try {
    if (!params.delta) {
      throw new Error("Delta filename is required");
    }

    const appEntry = await getCurrentAppEntry(request);

    return await getBinaryFile(appEntry.id, `${params.delta}.delta`);
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
