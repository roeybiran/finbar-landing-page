
for (const reel of document.querySelectorAll<HTMLElement>("[data-reel-marquee]")) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    continue;
  }

  if (reel.dataset.reelMarqueeReady === "true" || reel.children.length < 2) {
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

  reel.dataset.reelMarqueeReady = "true";
  reel.classList.add("reel--marquee");
}
