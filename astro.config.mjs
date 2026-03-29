// @ts-check
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

export default defineConfig({
  output: "server",
  vite: {
    css: {
      transformer: "lightningcss",
    },
  },
  adapter: vercel(),
});
