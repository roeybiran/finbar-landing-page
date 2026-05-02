import { getAppcastItems, getTextFile } from "./s3";

export type ReleaseNoteSection = {
  version: string;
  date: string;
  description: string;
  downloadURL?: string;
};

type ReleaseNotesFileEntry = {
  body?: unknown;
  date?: unknown;
  version?: unknown;
};

export async function getReleaseNotes(slug: string): Promise<ReleaseNoteSection[]> {
  const releaseNotesFile = await getTextFile(slug, "release-notes.json");
  const appcastItems = await getAppcastItems(slug).catch(() => []);
  const downloadableVersions = new Set(
    appcastItems.flatMap((item) => item.link ? [item.version] : []),
  );

  if (!releaseNotesFile) {
    throw new Error(`No release-notes.json found for ${slug}`);
  }

  const releaseNotes = JSON.parse(releaseNotesFile) as unknown;

  if (!Array.isArray(releaseNotes)) {
    throw new Error(`Invalid release-notes.json found for ${slug}`);
  }

  return releaseNotes.flatMap((entry: ReleaseNotesFileEntry) => {
    if (
      typeof entry.body !== "string" ||
      typeof entry.date !== "string" ||
      typeof entry.version !== "string" ||
      Number.isNaN(new Date(entry.date).valueOf())
    ) {
      return [];
    }

    const releaseSection: ReleaseNoteSection = {
      date: entry.date,
      description: entry.body,
      version: entry.version,
    };

    if (downloadableVersions.has(entry.version)) {
      releaseSection.downloadURL = `/download?version=${encodeURIComponent(entry.version)}`;
    }

    return [releaseSection];
  });
}
