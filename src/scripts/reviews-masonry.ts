const list = document.querySelector<HTMLElement>(".reviews__list");

if (list && !CSS.supports("display", "grid-lanes")) {
  const items = [...list.children] as HTMLElement[];
  list.classList.add("is-masonry");

  const place = () => {
    items.forEach((item) => (item.style.gridArea = ""));
    const style = getComputedStyle(list);
    const gap = parseFloat(style.columnGap);
    const tolerance = parseFloat(style.fontSize);
    const columns = style.gridTemplateColumns.split(" ").map(() => 0);
    const spans = items.map((item) => Math.ceil(item.getBoundingClientRect().height + gap));
    items.forEach((item, index) => {
      const shortest = Math.min(...columns);
      const column = columns.findIndex((height) => height <= shortest + tolerance);
      item.style.gridArea = `${columns[column]! + 1} / ${column + 1} / span ${spans[index]}`;
      columns[column]! += spans[index]!;
    });
  };

  const observer = new ResizeObserver(place);
  [list, ...items].forEach((element) => observer.observe(element));
}
