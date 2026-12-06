// The release files in the R2 bucket bound as RELEASES (see wrangler.jsonc):
// the DMGs, deltas, appcast.xml and release-notes.json that
// `npm run upload-release` publishes. Prerendered pages read it at build time
// (the binding is "remote", so builds reach the real bucket); the release file
// routes read it on each request.
import { env } from "cloudflare:workers";
import { getDownloads, parseAppcast } from "./appcast";

export async function getText(key: string) {
  const object = await env.RELEASES.get(key);

  if (!object) {
    throw new Error(`${key} is missing from the releases bucket`);
  }

  return object.text();
}

export async function getAppcastItems() {
  return parseAppcast(await getText("appcast.xml"));
}

export async function getDownloadLinks() {
  return getDownloads(await getAppcastItems());
}

// Streams a release file, with conditional and range requests.
export async function serveFile(request: Request, key: string) {
  const object =
    request.method === "HEAD"
      ? await env.RELEASES.head(key)
      : await env.RELEASES.get(key, {
          onlyIf: request.headers,
          range: request.headers,
        });

  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("ETag", object.httpEtag);
  headers.set("Accept-Ranges", "bytes");
  // The appcast changes with every release; versioned files never change.
  headers.set(
    "Cache-Control",
    key === "appcast.xml" ? "public, max-age=300" : "public, max-age=31536000, immutable",
  );

  if (!("body" in object)) {
    // HEAD, or a conditional GET whose precondition failed.
    headers.set("Content-Length", String(object.size));
    return new Response(null, { status: request.method === "GET" ? 304 : 200, headers });
  }

  const body = (object as R2ObjectBody).body;
  const range = object.range as { offset?: number; length?: number; suffix?: number } | undefined;

  if (request.headers.has("Range") && range) {
    const offset = range.suffix !== undefined ? object.size - range.suffix : (range.offset ?? 0);
    const length = range.suffix ?? range.length ?? object.size - offset;
    headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
    return new Response(body, { status: 206, headers });
  }

  return new Response(body, { headers });
}
