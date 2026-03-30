import rehypeStringify from "rehype-stringify";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import remarkSmartypants from "remark-smartypants";
import { unified } from "unified";

export async function renderMarkdown(markdown: string) {
  return String(
    await unified()
      .use(remarkParse)
      .use(remarkSmartypants)
      .use(remarkRehype)
      .use(rehypeStringify)
      .process(markdown),
  );
}
