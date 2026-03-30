import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { appIdFromEntry, createAppSchema } from "./index";

const apps = defineCollection({
  loader: glob({
    base: "src/content/apps",
    pattern: "*/app.yaml",
    generateId: ({ entry }) => appIdFromEntry(entry),
  }),
  schema: ({ image }) => createAppSchema(z, image),
});

const appDocuments = defineCollection({
  loader: glob({
    base: "src/content/apps",
    pattern: "*/*.{md,mdx}",
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ""),
  }),
});

export const collections = {
  apps,
  appDocuments,
};
