import { toAppSlug } from "../../index";

export function getPublicFileURL(slug: string, filename: string) {
  const DOWNLOAD_BASE_URL = import.meta.env.DOWNLOAD_BASE_URL;

  if (!DOWNLOAD_BASE_URL) {
    throw new Error("Missing DOWNLOAD_BASE_URL environment variable");
  }

  const encodedPath = [toAppSlug(slug), ...filename.split("/")]
    .map((component) => encodeURIComponent(component))
    .join("/");

  return new URL(encodedPath, `${DOWNLOAD_BASE_URL.replace(/\/+$/, "")}/`).toString();
}
