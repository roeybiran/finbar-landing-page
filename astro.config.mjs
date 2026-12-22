// @ts-check
import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import sparkleReleases from "@roeybiran/sparkle-releases";
import { defineConfig } from "astro/config";

// The drawings that `npm run images` turns into the site's images.
/** @type {import("astro").AstroIntegration} */
const drawings = {
  name: "drawings",
  hooks: {
    "astro:config:setup": ({ command, injectRoute }) => {
      if (command === "dev") injectRoute({ pattern: "/drawings", entrypoint: "./src/drawings/index.astro" });
    },
  },
};

export default defineConfig({
  site: "https://www.finbarapp.com",
  build: {
    format: "file",
  },
  // Purchases happen on Gumroad. Temporary, so browsers don't cache the address for good.
  redirects: {
    "/purchase": { status: 302, destination: "https://roeybiran.gumroad.com/l/mgpnr" },
  },
  devToolbar: {
    enabled: false,
  },
  markdown: {
    rehypePlugins: [
      () => (tree) => {
        const nodes = [tree];

        for (const node of nodes) {
          if (!node || !Array.isArray(node.children)) {
            continue;
          }

          node.children = node.children.flatMap((child) => {
            if (child.type === "element" && child.tagName === "table") {
              return [
                {
                  type: "element",
                  tagName: "div",
                  properties: { className: ["markdown-table-scroll"] },
                  children: [child],
                },
              ];
            }

            nodes.push(child);
            return [child];
          });
        }
      },
    ],
  },
  vite: {
    build: {
      assetsInlineLimit: (file) => (file.endsWith(".js") ? false : undefined),
    },
    css: {
      transformer: "lightningcss",
    },
  },
  // Serves /appcast.xml, /*.dmg, /*.delta and /download from the R2 bucket
  // bound as RELEASES.
  integrations: [mdx(), sparkleReleases(), drawings],
  // Pages are prerendered, so they read release data from R2 at build time.
  // Only the release file routes above read R2 on each request.
  adapter: cloudflare({ imageService: "compile" }),
  session: false,
});
