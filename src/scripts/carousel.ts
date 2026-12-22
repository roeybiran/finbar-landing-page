const setup = (carousel: HTMLElement) => {
  const track = carousel.querySelector<HTMLElement>("[data-carousel-track]")!;
  const dots = carousel.querySelector<HTMLElement>("[data-carousel-dots]")!;
  const slides = [...track.children] as HTMLElement[];
  let stops: number[] = [];
  let buttons: HTMLButtonElement[] = [];

  const update = () => {
    const left = track.scrollLeft;
    const last = stops.length - 1;
    const next = stops.findIndex((stop) => stop > left);
    const page = next === -1 ? last : Math.max(0, next - 1);
    const from = stops[page] ?? 0;
    const to = stops[page + 1] ?? from;
    const progress = to > from ? Math.min(1, Math.max(0, (left - from) / (to - from))) : 0;
    dots.style.setProperty("--head", String(page + Math.min(1, progress * 2)));
    dots.style.setProperty("--tail", String(page + Math.max(0, progress * 2 - 1)));
    const current = Math.round(page + progress);
    buttons.forEach((button, index) => {
      if (index === current) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  };

  const measure = () => {
    const end = track.scrollWidth - track.clientWidth;
    const origin = slides[0]?.offsetLeft ?? 0;
    const starts = slides
      .filter((slide) => getComputedStyle(slide).scrollSnapAlign !== "none")
      .map((slide) => Math.min(end, slide.offsetLeft - origin));
    stops = starts.filter((stop, index) => index === 0 || stop - starts[index - 1]! > 1);

    const count = stops.length > 1 ? stops.length : 0;
    if (count !== buttons.length) {
      buttons.forEach((button) => button.remove());
      buttons = Array.from({ length: count }, (_, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "carousel__dot";
        button.setAttribute("aria-label", `Page ${index + 1} of ${count}`);
        button.addEventListener("click", () => track.scrollTo({ left: stops[index]! }));
        return button;
      });
      buttons.forEach((button) => dots.appendChild(button));
    }
    update();
  };

  track.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(measure).observe(track);
};

document.querySelectorAll<HTMLElement>("[data-carousel]").forEach(setup);
