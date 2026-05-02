import { getEntry } from "astro:content";

export async function getAppDocumentEntry(documentId: string) {
  const entry = await getEntry("appDocuments", documentId);

  if (!entry) {
    throw new Error(`Missing app document: ${documentId}`);
  }

  return entry;
}
