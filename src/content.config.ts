import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { fileURLToPath } from "node:url";
import { appIdFromEntry, createAppSchema } from "./index";

const contentBase = fileURLToPath(new URL("./content/", import.meta.url));

const apps = defineCollection({
  loader: glob({
    base: contentBase,
    pattern: "*/app.yaml",
    generateId: ({ entry }) => appIdFromEntry(entry),
  }),
  schema: ({ image }) => createAppSchema(z, image),
});

const appDocuments = defineCollection({
  loader: glob({
    base: contentBase,
    pattern: "*/*.{md,mdx}",
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ""),
  }),
});

export const collections = {
  apps,
  appDocuments,
};
