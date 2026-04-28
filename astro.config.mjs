// @ts-check
import mdx from "@astrojs/mdx";
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { rehypeWrapMarkdownTables } from "./src/utils/rehype-wrap-markdown-tables.mjs";

const APP_PORTS = {
  finbar: 4321,
  syphon: 4322,
};

const appSlug = process.env.APP_SLUG;
const appBuildSlug = appSlug ?? "default";
const appPort = appSlug ? APP_PORTS[appSlug] : undefined;
const projectRoot = fileURLToPath(new URL("./", import.meta.url));
const useIsolatedRoot = Boolean(appSlug) && process.env.NODE_ENV === "development";

export default defineConfig({
  root: useIsolatedRoot
    ? fileURLToPath(
        new URL(`./node_modules/.astro-root-${appBuildSlug}/`, import.meta.url)
      )
    : projectRoot,
  srcDir: fileURLToPath(new URL("./src/", import.meta.url)),
  publicDir: fileURLToPath(new URL("./public/", import.meta.url)),
  outDir: fileURLToPath(new URL("./dist/", import.meta.url)),
  cacheDir: fileURLToPath(
    new URL(`./node_modules/.astro-cache-${appBuildSlug}/`, import.meta.url)
  ),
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
    envDir: projectRoot,
  },
  integrations: [mdx()],
  adapter: vercel(),
});
