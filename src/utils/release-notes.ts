import { getAppcastItems, getTextFile } from "./s3";

export type ReleaseNoteSection = {
  date: string;
  description: string;
  downloadURL?: string;
  version: string;
};

type ReleaseNotesFileEntry = {
  body?: unknown;
  date?: unknown;
  version?: unknown;
};

export async function getReleaseNotes(slug: string): Promise<ReleaseNoteSection[]> {
  const releaseNotesFile = await getTextFile(slug, "release-notes.json");
  const appcastItems = releaseNotesFile
    ? await getAppcastItems(slug).catch(() => [])
    : await getAppcastItems(slug);
  const downloadableVersions = new Set(
    appcastItems.flatMap((item) => item.link ? [item.version] : []),
  );

  if (releaseNotesFile) {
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

  return appcastItems.flatMap((section) => {
    if (!section.description) {
      return [];
    }

    if (!section.date || Number.isNaN(new Date(section.date).valueOf())) {
      return [];
    }

    const releaseSection: ReleaseNoteSection = {
      date: section.date,
      description: section.description,
      version: section.version,
    };

    if (section.link) {
      releaseSection.downloadURL = `/download?version=${encodeURIComponent(section.version)}`;
    }

    return [releaseSection];
  });
}
