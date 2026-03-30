// @ts-check
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";
import process from "node:process";

const cacheDir = process.env.APP_SLUG ? `.astro-${process.env.APP_SLUG}` : ".astro";

export default defineConfig({
  cacheDir,
  devToolbar: {
    enabled: false,
  },
  output: "server",
  vite: {
    css: {
      transformer: "lightningcss",
    },
  },
  adapter: vercel(),
});
