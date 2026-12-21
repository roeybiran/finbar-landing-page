import type { SchemaContext } from "astro:content";

export function createAppSchema(
  z: typeof import("astro/zod").z,
  image: SchemaContext["image"]
) {
  const appExtraFeatureSchema = z.object({
    title: z.string(),
    content: z.string(),
    /** Shows a "new" tag before the title. */
    isNew: z.boolean().optional(),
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
    imageDark: z.url().optional(),
    alt: z.string(),
  });

  const appComparisonSchema = z.object({
    title: z.string(),
    other: z.string(),
    rows: z.array(z.string()),
  });

  return z.object({
    name: z.string(),
    tagline: z.string(),
    footerSlogan: z.string(),
    intro: z.string(),
    releaseDate: z.date(),
    appIcon: image(),
    appIconDark: image().optional(),
    gumroadId: z.string(),
    metaDescription: z.string(),
    siteUrl: z.url(),
    downloadName: z.string(),
    ogImagePath: z.string(),
    overview: z.string(),
    help: z.string(),
    troubleshooting: z.string(),
    privacy: z.string(),
    contactEmail: z.email(),
    extraFeatures: z.array(appExtraFeatureSchema).default([]),
    comparison: appComparisonSchema.optional(),
    reviews: z.array(appReviewSchema).optional(),
    badges: z.array(appBadgeSchema).default([]),
  });
}
