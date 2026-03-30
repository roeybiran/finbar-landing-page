
for (const reel of document.querySelectorAll<HTMLElement>("[data-marquee]")) {
  if (reel.children.length < 2) {
    continue;
  }

  for (const child of Array.from(reel.children)) {
    const clone = child.cloneNode(true);

    if (!(clone instanceof HTMLElement)) {
      continue;
    }

    clone.setAttribute("aria-hidden", "true");
    reel.append(clone);
  }

  reel.classList.add("marquee");
}
