import { getEntry } from "astro:content";
import { isAppSlug } from "../index";

export async function getCurrentAppEntry() {
  const appSlug = import.meta.env.APP_SLUG;

  if (!appSlug) {
    throw new Error("Could not determine app. Set APP_SLUG.");
  }

  if (!isAppSlug(appSlug)) {
    throw new Error(`Invalid app slug: ${appSlug}`);
  }

  const entry = await getEntry("apps", appSlug);

  if (!entry) {
    throw new Error(`Missing app entry: ${appSlug}`);
  }

  return entry;
}

export async function getAppDocumentEntry(documentId: string) {
  const entry = await getEntry("appDocuments", documentId);

  if (!entry) {
    throw new Error(`Missing app document: ${documentId}`);
  }

  return entry;
}
