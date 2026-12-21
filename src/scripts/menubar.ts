const bar = document.querySelector<HTMLElement>("[data-menubar]");
if (bar) {
  const titles = [...bar.querySelectorAll<HTMLButtonElement>("[data-menu-title]")];
  const menuFor = (title: HTMLButtonElement) =>
    document.getElementById(title.getAttribute("commandfor")!)!;
  const titleFor = (menu: HTMLElement) =>
    titles.find((title) => title.getAttribute("commandfor") === menu.id)!;
  const itemsOf = (menu: HTMLElement) => [...menu.querySelectorAll<HTMLAnchorElement>(".menu__item")];
  const openTitle = () => titles.find((title) => menuFor(title).matches(":popover-open"));
  const enterOnOpen = new WeakMap<HTMLElement, "first" | "last">();

  if (!("command" in HTMLButtonElement.prototype)) {
    titles.forEach((title) => {
      title.setAttribute("popovertarget", title.getAttribute("commandfor")!);
      title.removeAttribute("command");
    });
  }

  const show = (title: HTMLButtonElement, enter?: "first" | "last") => {
    const menu = menuFor(title);
    if (enter) enterOnOpen.set(menu, enter);
    if (menu.matches(":popover-open")) {
      if (enter) (enter === "first" ? itemsOf(menu)[0] : itemsOf(menu).at(-1))?.focus();
      return;
    }
    (menu.showPopover as (options: { source: HTMLElement }) => void).call(menu, { source: title });
  };

  const close = (returnFocus = false) => {
    const title = openTitle();
    if (!title) return;
    menuFor(title).hidePopover();
    if (returnFocus) title.focus();
  };

  titles.forEach((title, i) => {
    const menu = menuFor(title);

    menu.addEventListener("toggle", (event) => {
      const isOpen = (event as ToggleEvent).newState === "open";
      title.setAttribute("aria-expanded", String(isOpen));
      bar.classList.toggle("is-tracking", Boolean(openTitle()));
      if (isOpen && !CSS.supports("position-area", "block-end")) {
        const anchor = title.getBoundingClientRect();
        const room = document.documentElement.clientWidth - 4;
        menu.style.left = `${Math.max(4, Math.min(anchor.left, room - menu.offsetWidth))}px`;
        menu.style.top = `${anchor.bottom + 4}px`;
      }
      const enter = enterOnOpen.get(menu);
      enterOnOpen.delete(menu);
      if (isOpen && enter) (enter === "first" ? itemsOf(menu)[0] : itemsOf(menu).at(-1))?.focus();
    });

    title.addEventListener("click", (event) => {
      if (event.detail === 0 && !menu.matches(":popover-open")) enterOnOpen.set(menu, "first");
    });

    title.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      const current = openTitle();
      if (!current || current === title) return;
      show(title);
      title.focus({ preventScroll: true });
    });

    title.addEventListener("keydown", (event) => {
      const go = (step: number) => {
        const next = titles[(i + step + titles.length) % titles.length]!;
        const wasOpen = Boolean(openTitle());
        next.focus();
        if (wasOpen) show(next);
      };
      if (event.key === "ArrowDown") {
        event.preventDefault();
        show(title, "first");
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        show(title, "last");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    });
  });

  bar.addEventListener("keydown", (event) => {
    const target = event.target as HTMLElement;
    const menu = target.closest<HTMLElement>(".menu");
    if (!menu || !target.classList.contains("menu__item")) return;
    const items = itemsOf(menu);
    const index = items.indexOf(target as HTMLAnchorElement);
    const i = titles.indexOf(titleFor(menu));
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      items[(index + step + items.length) % items.length]?.focus();
    } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      const next = titles[(i + step + titles.length) % titles.length]!;
      next.focus({ preventScroll: true });
      show(next, "first");
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close();
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      const key = event.key.toLowerCase();
      const match = [...items.slice(index + 1), ...items.slice(0, index + 1)].find((item) =>
        item.textContent!.trim().toLowerCase().startsWith(key),
      );
      match?.focus();
    }
  });

  bar.addEventListener("pointerover", (event) => {
    const item = (event.target as HTMLElement).closest<HTMLAnchorElement>(".menu__item");
    if (item) item.focus({ preventScroll: true });
  });

  bar.addEventListener("click", (event) => {
    const item = (event.target as HTMLElement).closest<HTMLAnchorElement>(".menu__item");
    if (!item) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      close();
      return;
    }
    event.preventDefault();
    item.classList.add("is-chosen");
    setTimeout(() => {
      item.classList.remove("is-chosen");
      close();
      const url = new URL(item.href, location.href);
      if (url.pathname === location.pathname && url.hash) {
        document.querySelector(url.hash)?.scrollIntoView({ behavior: "smooth" });
        history.pushState(null, "", url.hash);
      } else {
        location.href = item.href;
      }
    }, 180);
  });

  bar.addEventListener("focusout", (event) => {
    const next = event.relatedTarget as Node | null;
    if (next && !bar.contains(next)) close();
  });

  // The clock, like the one in the real menu bar.
  const clock = bar.querySelector<HTMLElement>("[data-clock]");
  const tick = () => {
    if (!clock) return;
    clock.textContent = new Date().toLocaleString(undefined, {
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
    });
    setTimeout(tick, 60_000 - (Date.now() % 60_000));
  };
  tick();
}
