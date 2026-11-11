import type { SchemaContext } from "astro:content";

export const appSlugs = ["finbar", "syphon"] as const;

export type AppSlug = (typeof appSlugs)[number];

export function appIdFromEntry(entry: string) {
  return entry.split("/")[0] as AppSlug;
}

export function toAppSlug(value: string) {
  if (isAppSlug(value)) {
    return value;
  }

  throw new Error(`Invalid app slug: ${value}`);
}

export function createAppSchema(
  z: typeof import("astro/zod").z,
  image: SchemaContext["image"]
) {
  const appExtraFeatureSchema = z.object({
    title: z.string(),
    content: z.string(),
    image: image().optional(),
  });

  const appReviewSchema = z.object({
    text: z.string(),
    reviewer: z.string(),
    url: z.url(),
    platform: z.string(),
    avatar: image().optional(),
    rating: z.number().optional(),
  });

  const appBadgeSchema = z.object({
    url: z.url(),
    image: z.url(),
    alt: z.string(),
  });

  return z.object({
    name: z.string(),
    tagline: z.string(),
    footerSlogan: z.string(),
    intro: z.string(),
    releaseDate: z.date(),
    appIcon: image(),
    heroImage: image(),
    gumroadId: z.string(),
    metaDescription: z.string(),
    siteUrl: z.url(),
    downloadName: z.string(),
    xHandle: z.string(),
    ogImagePath: z.string(),
    overview: z.string(),
    help: z.string(),
    troubleshooting: z.string(),
    privacy: z.string(),
    contactEmail: z.email(),
    extraFeatures: z.array(appExtraFeatureSchema).default([]),
    reviews: z.array(appReviewSchema).optional(),
    badges: z.array(appBadgeSchema).default([]),
  });
}

export function isAppSlug(value: string): value is AppSlug {
  return appSlugs.includes(value as AppSlug);
}
