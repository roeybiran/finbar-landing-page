const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const settleDelay = 140;
const hasScrollEnd = "onscrollend" in window;

const setup = (carousel: HTMLElement) => {
  const track = carousel.querySelector<HTMLElement>("[data-carousel-track]")!;
  const dots = carousel.querySelector<HTMLElement>("[data-carousel-dots]")!;
  const fill = carousel.querySelector<HTMLElement>("[data-carousel-fill]")!;
  const duration = Number(carousel.dataset.seconds) * 1000;
  const slides = [...track.children] as HTMLElement[];
  let stops: number[] = [];
  let buttons: HTMLButtonElement[] = [];
  let current = 0;
  let timer: Animation | undefined;
  let timedPage = 0;
  let settling = 0;
  let moving = false;
  let visible = false;
  let hovered = false;
  let touched = false;
  let stopped = false;

  const label = () => {
    buttons.forEach((button, index) => {
      const page = `Page ${index + 1} of ${buttons.length}`;
      const isCurrent = index === current;
      if (isCurrent) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      const action = isCurrent && timer ? `, ${stopped ? "play" : "pause"}` : "";
      button.setAttribute("aria-label", page + action);
    });
  };

  const sync = () => {
    if (!timer) return;
    const isPaused =
      moving || hovered || touched || stopped || !visible || document.hidden || carousel.matches(":has(:focus-visible)");
    if (isPaused) timer.pause();
    else if (timer.playState !== "running") timer.play();
  };

  const goTo = (page: number) => track.scrollTo({ left: stops[page] ?? 0 });

  const restart = () => {
    const isFull = timer?.playState === "finished";
    timer?.cancel();
    timer = undefined;
    timedPage = current;
    if (buttons.length && !reduceMotion.matches) {
      timer = fill.animate({ translate: ["-100%", "0"] }, { duration, fill: "both" });
      timer.pause();
      timer.onfinish = () => goTo((current + 1) % buttons.length);
      if (isFull) fill.parentElement!.animate({ background: ["var(--worm)", "var(--worm-track)"] }, 250);
    }
    label();
    sync();
  };

  const update = () => {
    const left = track.scrollLeft;
    const next = stops.findIndex((stop) => stop > left);
    const page = next === -1 ? stops.length - 1 : Math.max(0, next - 1);
    const from = stops[page] ?? 0;
    const to = stops[page + 1] ?? from;
    const progress = to > from ? Math.min(1, Math.max(0, (left - from) / (to - from))) : 0;
    dots.style.setProperty("--head", String(page + Math.min(1, progress * 2)));
    dots.style.setProperty("--tail", String(page + Math.max(0, progress * 2 - 1)));
    const nearest = Math.round(page + progress);
    if (nearest !== current) {
      current = nearest;
      label();
    }
  };

  const settle = () => {
    window.clearTimeout(settling);
    moving = false;
    if (current !== timedPage) restart();
    else sync();
  };

  const measure = () => {
    const end = track.scrollWidth - track.clientWidth;
    const origin = slides[0]?.offsetLeft ?? 0;
    const starts = slides
      .filter((slide) => getComputedStyle(slide).scrollSnapAlign !== "none")
      .map((slide) => Math.min(end, slide.offsetLeft - origin));
    stops = starts.filter((stop, index) => index === 0 || stop - starts[index - 1]! > 1);

    const count = stops.length > 1 ? stops.length : 0;
    const isChanged = count !== buttons.length;
    if (isChanged) {
      buttons.forEach((button) => button.remove());
      buttons = Array.from({ length: count }, (_, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "carousel__dot";
        button.style.setProperty("--index", String(index));
        button.addEventListener("click", () => {
          if (index !== current) {
            goTo(index);
          } else if (timer) {
            stopped = !stopped;
            label();
            sync();
          }
        });
        return button;
      });
      buttons.forEach((button) => dots.appendChild(button));
    }
    update();
    if (isChanged) restart();
  };

  track.addEventListener(
    "scroll",
    () => {
      moving = true;
      update();
      sync();
      window.clearTimeout(settling);
      if (!hasScrollEnd) settling = window.setTimeout(settle, settleDelay);
    },
    { passive: true },
  );
  track.addEventListener("scrollend", settle);

  track.addEventListener("pointerenter", (event) => {
    hovered = event.pointerType === "mouse";
    sync();
  });
  track.addEventListener("pointerleave", () => {
    hovered = false;
    sync();
  });
  track.addEventListener(
    "touchstart",
    () => {
      touched = true;
      sync();
    },
    { passive: true },
  );
  for (const type of ["touchend", "touchcancel"] as const) {
    track.addEventListener(type, () => {
      touched = false;
      sync();
    });
  }
  carousel.addEventListener("focusin", sync);
  carousel.addEventListener("focusout", () => requestAnimationFrame(sync));
  document.addEventListener("visibilitychange", sync);
  reduceMotion.addEventListener("change", restart);

  new IntersectionObserver(
    (entries) => {
      visible = (entries.at(-1)?.intersectionRatio ?? 0) >= 0.6;
      sync();
    },
    { threshold: 0.6 },
  ).observe(carousel);
  new ResizeObserver(measure).observe(track);
};

document.querySelectorAll<HTMLElement>("[data-carousel]").forEach(setup);
