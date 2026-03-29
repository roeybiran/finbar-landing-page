import { getCollection, getEntry } from "astro:content";
import { isAppSlug, sortAppEntriesBySlug, type AppSlug } from "../index";

const devAppsByPort = {
  "4321": "finbar",
  "4322": "syphon",
} as const satisfies Record<string, AppSlug>;

function getRequestHost(request: Request) {
  const requestUrl = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const hostHeader = request.headers.get("host");
  const rawHost = forwardedHost ?? hostHeader ?? requestUrl.host;

  return rawHost.split(",")[0]?.trim().toLowerCase() ?? requestUrl.host.toLowerCase();
}

function getRequestPort(request: Request) {
  const requestUrl = new URL(request.url);
  const requestHost = getRequestHost(request);

  if (requestHost.includes(":")) {
    return requestHost.split(":").pop() ?? requestUrl.port;
  }

  return requestUrl.port;
}

function isLocalHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

export async function getCurrentAppEntry(request: Request) {
  const requestUrl = new URL(request.url);
  const requestHost = getRequestHost(request);
  const requestHostname = requestHost.replace(/:\d+$/, "");
  const entries = sortAppEntriesBySlug(await getCollection("apps"));

  const directMatch = entries.find((entry) => {
    const appUrl = new URL(entry.data.siteUrl);

    return requestHostname === appUrl.hostname || requestHostname === `www.${appUrl.hostname}`;
  });

  if (directMatch) {
    return directMatch;
  }

  const queryApp = requestUrl.searchParams.get("app") ?? requestUrl.searchParams.get("product");

  if (queryApp && isAppSlug(queryApp)) {
    const queriedEntry = await getEntry("apps", queryApp);

    if (queriedEntry) {
      return queriedEntry;
    }
  }

  if (isLocalHost(requestHostname)) {
    const requestPort = getRequestPort(request);
    const portApp =
      requestPort in devAppsByPort
        ? devAppsByPort[requestPort as keyof typeof devAppsByPort]
        : undefined;

    if (portApp) {
      const portEntry = await getEntry("apps", portApp);

      if (portEntry) {
        return portEntry;
      }
    }
  }

  if (entries[0]) {
    return entries[0];
  }

  throw new Error("No app entries found");
}

export async function getAppDocumentEntry(documentId: string) {
  const entry = await getEntry("appDocuments", documentId);

  if (!entry) {
    throw new Error(`Missing app document: ${documentId}`);
  }

  return entry;
}
