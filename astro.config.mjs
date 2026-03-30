// @ts-check
import mdx from "@astrojs/mdx";
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import process from "node:process";

export default defineConfig({
  cacheDir: `./node_modules/.astro-${process.env.APP_SLUG}`,
  devToolbar: {
    enabled: false,
  },
  output: "server",
  vite: {
    css: {
      transformer: "lightningcss",
    },
  },
  integrations: [mdx()],
  adapter: vercel(),
});
