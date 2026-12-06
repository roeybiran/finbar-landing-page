import { getEntry } from "astro:content";

export async function getAppEntry() {
  const entry = await getEntry("app", "app");

  if (!entry) {
    throw new Error("Missing src/content/app.yaml");
  }

  return entry;
}
