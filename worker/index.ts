// Serves the release files from the R2 bucket at the site's own URLs, so the
// appcast, the DMG and delta links in it, Homebrew and old app versions keep
// working. Everything else is a static page from dist/ (see wrangler.jsonc).
import { getDownloads, parseAppcast } from "../src/release/appcast";

interface Env {
  ASSETS: Fetcher;
  RELEASES: R2Bucket;
}

const RELEASE_FILE = /^\/[^/]+\.(dmg|delta)$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method !== "GET" && request.method !== "HEAD") {
      return env.ASSETS.fetch(request);
    }

    if (url.pathname === "/download") {
      return download(url, env);
    }

    if (url.pathname === "/appcast.xml" || RELEASE_FILE.test(url.pathname)) {
      return serveObject(request, env, decodeURIComponent(url.pathname.slice(1)));
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;

// /download: the latest DMG; /download?version=1.2: that version's DMG.
async function download(url: URL, env: Env) {
  const appcast = await env.RELEASES.get("appcast.xml");
  const downloads = appcast ? getDownloads(parseAppcast(await appcast.text())) : [];
  const version = url.searchParams.get("version");
  const match = version
    ? downloads.find((entry) => entry.version === version)
    : downloads[0];

  if (!match) {
    return new Response("Not found", { status: 404 });
  }

  return Response.redirect(new URL(`/${encodeURIComponent(match.filename)}`, url).toString(), 302);
}

async function serveObject(request: Request, env: Env, key: string) {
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

  if (!isObjectBody(object)) {
    // HEAD, or a conditional GET whose precondition failed.
    headers.set("Content-Length", String(object.size));
    const notModified = request.method === "GET";
    return new Response(null, { status: notModified ? 304 : 200, headers });
  }

  if (request.headers.has("Range") && object.range) {
    const range = object.range as { offset?: number; length?: number; suffix?: number };
    const offset = range.suffix !== undefined ? object.size - range.suffix : (range.offset ?? 0);
    const length = range.suffix ?? range.length ?? object.size - offset;
    headers.set("Content-Range", `bytes ${offset}-${offset + length - 1}/${object.size}`);
    return new Response(object.body, { status: 206, headers });
  }

  return new Response(object.body, { headers });
}

function isObjectBody(object: R2Object): object is R2ObjectBody {
  return "body" in object;
}
