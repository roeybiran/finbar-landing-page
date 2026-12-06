// @ts-check
import cloudflare from "@astrojs/cloudflare";
import mdx from "@astrojs/mdx";
import sparkleReleases from "@roeybiran/sparkle-releases";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://finbarapp.com",
  build: {
    format: "file",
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
    css: {
      transformer: "lightningcss",
    },
  },
  // Serves /appcast.xml, /*.dmg, /*.delta and /download from the R2 bucket
  // bound as RELEASES.
  integrations: [mdx(), sparkleReleases()],
  // Pages are prerendered unless they opt out with `prerender = false`; the
  // ones that show release data, and the release file routes, read R2 on
  // each request.
  adapter: cloudflare({ imageService: "compile" }),
  session: false,
});
