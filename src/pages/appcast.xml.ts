import type { APIRoute } from "astro";
import { getCurrentAppEntry } from "../utils/getCurrentAppEntry";
import { getTextFile } from "../utils/s3/getTextFile";

export const GET: APIRoute = async () => {
  try {
    const appEntry = await getCurrentAppEntry();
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
