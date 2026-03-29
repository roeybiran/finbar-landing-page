import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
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
    pattern: "*/*.md",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
});

export const collections = {
  apps,
  appDocuments,
};
