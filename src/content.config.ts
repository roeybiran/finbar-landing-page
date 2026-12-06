import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { createAppSchema } from "./index";

const app = defineCollection({
  loader: glob({
    base: "src/content",
    pattern: "app.yaml",
    generateId: () => "app",
  }),
  schema: ({ image }) => createAppSchema(z, image),
});

const appDocuments = defineCollection({
  loader: glob({
    base: "src/content",
    pattern: "*.{md,mdx}",
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ""),
  }),
});

export const collections = {
  app,
  appDocuments,
};
