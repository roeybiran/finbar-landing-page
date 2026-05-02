import { getAppcastItems } from "./getAppcastItems";

type AppDownload = {
  filename: string;
  minimumSystemVersion?: string;
  version: string;
};

export async function getDownloadLinks(slug: string) {
  const downloads: AppDownload[] = (await getAppcastItems(slug)).flatMap((item) => {
    if (!item.link) {
      return [];
    }

    const filename = decodeURIComponent(new URL(item.link).pathname)
      .split("/")
      .pop();

    return filename
      ? [{
          filename,
          ...(item.minimumSystemVersion
            ? { minimumSystemVersion: item.minimumSystemVersion }
            : {}),
          version: item.version,
        }]
      : [];
  });

  if (!downloads.length) {
    throw new Error(`No DMG downloads found in appcast for ${slug}`);
  }

  return downloads;
}
