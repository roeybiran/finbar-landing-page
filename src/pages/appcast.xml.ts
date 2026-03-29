import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/app";
import { getTextFile } from "../utils/s3";

export const GET: APIRoute = async ({ request }) => {
  try {
    const appEntry = await getCurrentAppEntry(request);
    const text = await getTextFile(appEntry.id, "appcast.xml");

    return new Response(text, {
      status: 200,
      headers: {
        "Content-Type": "application/xml",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
};
