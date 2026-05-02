import { getAppcastItems } from "./s3";

export type ReleaseNoteSection = {
  date: string;
  description: string;
  downloadURL?: string;
  version: string;
};

export async function getReleaseNotes(slug: string): Promise<ReleaseNoteSection[]> {
  return (await getAppcastItems(slug))
    .flatMap((section) => {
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
