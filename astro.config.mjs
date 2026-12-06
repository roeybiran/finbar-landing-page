// @ts-check
import mdx from "@astrojs/mdx";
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
  integrations: [mdx()],
});
