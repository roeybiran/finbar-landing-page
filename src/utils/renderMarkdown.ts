import type { Element, Root } from "hast";
import rehypeStringify from "rehype-stringify";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import remarkSmartypants from "remark-smartypants";
import { unified } from "unified";

export async function renderMarkdown(markdown: string) {
  return String(
    await unified()
      .use(remarkParse)
      .use(remarkSmartypants, { dashes: true })
      .use(remarkRehype)
      .use(() => (tree: Root) => {
        const nodes: (Root | Element)[] = [tree];

        for (const node of nodes) {
          node.children = (node.children as Element["children"]).flatMap<Element["children"][number]>((child) => {
            if (child.type === "text") {
              child.value = child.value.replaceAll(" - ", " — ");
            }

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

            if (child.type === "element") nodes.push(child);
            return [child];
          });
        }
      })
      .use(rehypeStringify)
      .process(markdown),
  );
}
