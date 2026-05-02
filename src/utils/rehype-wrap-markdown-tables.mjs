export function rehypeWrapMarkdownTables() {
  return (tree) => {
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
  };
}
