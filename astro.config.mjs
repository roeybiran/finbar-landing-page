// @ts-check
import mdx from "@astrojs/mdx";
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import process from "node:process";
import { rehypeWrapMarkdownTables } from "./src/utils/rehype-wrap-markdown-tables.mjs";

const APP_PORTS = {
  finbar: 4321,
  syphon: 4322,
};

const appSlug = process.env.APP_SLUG;
const appPort = appSlug ? APP_PORTS[appSlug] : undefined;

export default defineConfig({
  cacheDir: `./node_modules/.astro-${process.env.APP_SLUG}`,
  devToolbar: {
    enabled: false,
  },
  markdown: {
    rehypePlugins: [rehypeWrapMarkdownTables],
  },
  output: "server",
  server: {
    port: appPort,
  },
  preview: {
    port: appPort,
  },
  vite: {
    css: {
      transformer: "lightningcss",
    },
  },
  integrations: [mdx()],
  adapter: vercel(),
});
