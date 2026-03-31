function wrapTables(node) {
  if (!node || !Array.isArray(node.children)) {
    return;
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

    wrapTables(child);
    return [child];
  });
}

export function rehypeWrapMarkdownTables() {
  return (tree) => {
    wrapTables(tree);
  };
}
