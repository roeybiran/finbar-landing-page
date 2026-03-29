export const appSlugs = ["finbar", "syphon"] as const;

export type AppSlug = (typeof appSlugs)[number];

export function appIdFromEntry(entry: string) {
  return entry.split("/")[0] as AppSlug;
}

export function createAppSchema(
  z: typeof import("astro:content").z,
  image: () => unknown
) {
  const appReviewSchema = z.object({
    text: z.string(),
    reviewer: z.string(),
    url: z.string().url(),
    platform: z.string(),
    rating: z.number().optional(),
  });

  return z.object({
    name: z.string(),
    tagline: z.string(),
    releaseDate: z.date(),
    icon: image(),
    coverImage: image(),
    purchasePolicy: z.string(),
    gumroadId: z.string(),
    metaDescription: z.string(),
    siteUrl: z.string().url(),
    downloadName: z.string(),
    xHandle: z.string(),
    faviconPath: z.string(),
    ogImagePath: z.string(),
    overview: z.string(),
    userGuide: z.string(),
    troubleshooting: z.string(),
    privacy: z.string(),
    contactEmail: z.string().email(),
    reviews: z.array(appReviewSchema).optional(),
  });
}

export function isAppSlug(value: string): value is AppSlug {
  return appSlugs.includes(value as AppSlug);
}

export function sortAppEntriesBySlug<T extends { id: string }>(entries: T[]) {
  return [...entries].sort((left, right) => left.id.localeCompare(right.id));
}
