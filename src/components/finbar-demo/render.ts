// Renders the Finbar demo scenes (wallpaper, host window and the Finbar
// panel) as SVG markup. Used at build time for the still frame and in the
// browser to play the timeline. All coordinates are in the recording's
// 1080 × 1080 pixel space.

import finderIcon from "../../assets/app-icons/finder.webp";
import notesIcon from "../../assets/app-icons/notes.webp";
import safariIcon from "../../assets/app-icons/safari.webp";
import wallpaperLight from "../../assets/wallpaper/golden-gate.jpg";
import wallpaperDark from "../../assets/wallpaper/golden-gate-dark.jpg";
import { symbols } from "./symbols";

export type Row = {
  h?: string; // section header title
  t?: string; // item title
  i?: 0 | 1 | 2 | 3; // icon: menu, menu item (default), script, submenu
  m?: number[]; // matched character indices
  s?: string; // subtitle
  c?: number; // child count
  d?: number; // outline depth
  o?: "c" | "e"; // disclosure
  k?: 1; // checked
  x?: 1; // disabled
  e?: string; // key equivalent
  r?: 1; // used recently
};

export type Frame = {
  t: number;
  h?: 1; // hidden
  r?: number[];
  q?: string;
  s?: string; // scope token
  o?: 1; // outline mode
  x?: 1; // clear button
  sel?: number;
  n?: 1; // ⌘ is held, so the first nine items show their number
  sc?: number; // rows scrolled off the top
  fl?: string;
  fr?: string;
};

export type Timeline = {
  duration: number;
  app: "finder" | "notes" | "safari";
  rows: Row[];
  frames: Frame[];
};

export type FinderFile = {
  name: string;
  date: string;
  size: string;
  kind: string;
  zip?: boolean;
  pending?: boolean;
};

export type FinderState = {
  t: number;
  files: FinderFile[];
  selected: string[];
  status: string;
};

export type FinderWindow = {
  kind: "finder";
  x: number;
  y: number;
  scale: number;
  states: FinderState[];
};

export type ContextMenuItem =
  | "separator"
  | { title: string; key?: string; icon?: "clock" | "script"; submenu?: boolean };

export type ContextMenu = {
  x: number;
  y: number;
  width: number;
  items: ContextMenuItem[];
  open: number;
  pointer?: { x: number; y: number };
  submenu: { width: number; items: ContextMenuItem[]; open?: number };
};

/** The Mac's menu bar, with one of its menus open. */
export type MenuBar = {
  titles: string[];
  open: string;
  menu: Omit<ContextMenu, "x" | "y" | "pointer">;
};

export type Scene = {
  panel: { x: number; y: number; scale: number; maxHeight: number };
  timeline: Timeline;
};

const esc = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const f = (n: number) => (Math.round(n * 100) / 100).toString();

// Rough SF Pro advance width, refined in the browser with real measurements.
export const estimateWidth = (text: string, size: number, weight = 400) =>
  [...text].reduce((sum, ch) => {
    const w = /[il.,'’:;|!]/.test(ch)
      ? 0.26
      : /[  ]/.test(ch)
        ? 0.27
        : /[mwMW⌘]/.test(ch)
          ? 0.84
          : /[A-Z]/.test(ch)
            ? 0.66
            : /[ftjr]/.test(ch)
              ? 0.36
              : 0.54;
    return sum + w;
  }, 0) *
  size *
  (weight >= 600 ? 1.04 : 1);

export const latest = <T extends { t: number }>(items: T[], t: number): T => {
  let found = items[0]!;
  for (const item of items) {
    if (item.t <= t) found = item;
    else break;
  }
  return found;
};

/* ------------------------------------------------------------------ */
/* Wallpaper                                                            */
/* ------------------------------------------------------------------ */

export const renderWallpaper = (id: string, w: { scale: number; x: number; y: number }) => `
  <g transform="translate(${f(w.x)} ${f(w.y)}) scale(${f(w.scale)})" data-wallpaper="${id}">
    <image class="fd-wall-light" href="${wallpaperLight.src}" width="1080" height="1080" preserveAspectRatio="xMidYMid slice"/>
    <image class="fd-wall-dark" href="${wallpaperDark.src}" width="1080" height="1080" preserveAspectRatio="xMidYMid slice"/>
  </g>`;

export const renderDefs = (id: string) => `
  <defs>
    <filter id="${id}-backdrop" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="22"/>
      <feColorMatrix type="saturate" values="1.6"/>
    </filter>
    <filter id="${id}-window-shadow" x="-20%" y="-20%" width="140%" height="150%">
      <feDropShadow class="fd-shadow" dx="0" dy="14" stdDeviation="20"/>
    </filter>
    <filter id="${id}-pill-shadow" x="-20%" y="-40%" width="140%" height="180%">
      <feDropShadow class="fd-shadow-soft" dx="0" dy="1" stdDeviation="3"/>
    </filter>
  </defs>`;

/* ------------------------------------------------------------------ */
/* Notes                                                                */
/* ------------------------------------------------------------------ */

const notesToolbarIcons = `
    <rect class="fd-win-pill" x="294" y="7" width="126" height="36" rx="18" filter="url(#ID-pill-shadow)"/>
    <text class="fd-win-icon-text" x="316" y="31" text-anchor="middle">Aa</text>
    <g class="fd-win-icon" transform="translate(356 25)"><circle cx="-5" cy="-4.5" r="2.6"/><circle cx="-5" cy="4.5" r="2.6"/><path d="M0 -4.5h9M0 4.5h9M-7 -4.8l1.6 1.6 3-3.4"/></g>
    <g class="fd-win-icon" transform="translate(396 25)"><rect x="-9" y="-7" width="18" height="14" rx="2"/><path d="M-9 -2.3h18M-9 2.3h18M-2 -2.3v9.3"/></g>
    <circle class="fd-win-pill" cx="474" cy="25" r="18" filter="url(#ID-pill-shadow)"/>
    <path class="fd-win-icon" d="M468 19.5l5.5 5.5-5.5 5.5M475 19.5l5.5 5.5-5.5 5.5"/>`;

/** The Notes window frame: background, traffic lights, title and toolbar. */
export const renderNotesChrome = (
  id: string,
  width: number,
  height: number,
  title: string,
) => `
    <rect class="fd-window" width="${width}" height="${height}" rx="26" filter="url(#${id}-window-shadow)"/>
    <rect class="fd-window-edge" x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="25.5"/>
    <circle class="fd-light fd-light--close" cx="25" cy="25" r="6.5"/>
    <circle class="fd-light fd-light--min" cx="48" cy="25" r="6.5"/>
    <circle class="fd-light fd-light--max" cx="71" cy="25" r="6.5"/>
    <text class="fd-win-title" x="108" y="30.5">${esc(title)}</text>
    ${notesToolbarIcons.replace(/ID/g, id)}`;

/* ------------------------------------------------------------------ */
/* Finder                                                               */
/* ------------------------------------------------------------------ */

const docIcon = (x: number, y: number, zip = false) =>
  `<g transform="translate(${x} ${y})"><path class="fd-doc" d="M0 0h7.5l3.5 3.5V14H0z"/><path class="fd-doc-fold" d="M7.5 0v3.5H11"/>${
    zip ? `<path class="fd-doc-line" d="M5.5 4v1.5M5.5 7v1.5M5.5 10v1.5"/>` : `<path class="fd-doc-line" d="M2.2 6h6.6M2.2 8.3h6.6M2.2 10.6h5"/>`
  }</g>`;

const bigDoc = (zip: boolean, count: number) => {
  const sheet = (dx: number, dy: number) => `
    <g transform="translate(${dx} ${dy})">
      <path class="fd-big-doc" d="M47 98h96l40 40v150H47z"/>
      <path class="fd-big-doc-fold" d="M143 98v40h40"/>
    </g>`;
  if (zip) {
    return `${sheet(0, 0)}
      <rect class="fd-zip" x="104" y="104" width="22" height="58" rx="11"/>
      <path class="fd-zip-teeth" d="M106 172h10M114 182h10M106 192h10M114 202h10"/>
      <text class="fd-zip-label" x="115" y="270" text-anchor="middle">ZIP</text>`;
  }
  if (count > 1) return `${sheet(-8, 6)}${sheet(0, 0)}`;
  return sheet(0, 0);
};

export const renderFinder = (id: string, win: FinderWindow, state: FinderState) => {
  const width = 919;
  const height = 613;
  const selected = new Set(state.selected);
  const rows = state.files
    .map((file, i) => {
      const y = 85 + i * 20;
      const on = selected.has(file.name);
      return `
      <g class="fd-f-row${on ? " fd-f-row--on" : ""}${file.pending ? " fd-f-row--pending" : ""}">
        ${on ? `<rect class="fd-f-sel" x="10" y="${y}" width="660" height="20" rx="5"/>` : i % 2 ? `<rect class="fd-f-stripe" x="10" y="${y}" width="660" height="20" rx="5"/>` : ""}
        ${docIcon(28, y + 3, file.zip)}
        <text class="fd-f-cell" x="47" y="${y + 14.5}">${esc(file.name)}</text>
        <text class="fd-f-cell" x="278" y="${y + 14.5}">${esc(file.date)}</text>
        <text class="fd-f-cell" x="542" y="${y + 14.5}" text-anchor="end">${esc(file.size)}</text>
        <text class="fd-f-cell" x="556" y="${y + 14.5}">${esc(file.kind)}</text>
      </g>`;
    })
    .join("");
  const stripes = Array.from({ length: 20 }, (_, i) => state.files.length + i)
    .filter((i) => i % 2 === 1 && 85 + i * 20 + 20 < 560)
    .map((i) => `<rect class="fd-f-stripe" x="10" y="${85 + i * 20}" width="660" height="20" rx="5"/>`)
    .join("");
  const files = state.files.filter((file) => selected.has(file.name));
  const one = files.length === 1 ? files[0] : undefined;
  const inspector =
    files.length === 0
      ? ""
      : `
      <g transform="translate(680 0)">
        ${bigDoc(Boolean(one?.zip), files.length)}
        <text class="fd-i-name" x="10" y="372">${esc(one ? one.name : `${files.length} items`)}</text>
        <text class="fd-i-meta" x="10" y="393">${esc(
          one ? (one.zip ? `ZIP archive - ${one.size}` : "Plain Text Document - Zero bytes") : `${files.length} documents - Zero bytes`,
        )}</text>
        <text class="fd-i-head" x="10" y="417">Information</text>
        <text class="fd-i-key" x="10" y="439">Created</text>
        <text class="fd-i-val" x="213" y="439" text-anchor="end">${one?.zip ? "Today, 16:11" : "Today, 16:02"}</text>
        <path class="fd-i-sep" d="M10 448.5h203"/>
        <text class="fd-i-key" x="10" y="462">Modified</text>
        <text class="fd-i-val" x="213" y="462" text-anchor="end">${one?.zip ? "Today, 16:11" : "Today, 16:02"}</text>
        <text class="fd-i-head" x="10" y="494">Tags</text>
        <rect class="fd-i-field" x="10" y="503" width="203" height="30" rx="4"/>
        <text class="fd-i-placeholder" x="12" y="517">Add Tags…</text>
        <circle class="fd-i-more" cx="120" cy="568" r="6.5"/>
        <text class="fd-i-meta" x="120" y="597" text-anchor="middle">More…</text>
      </g>`;
  const crumbs = ["Macintosh HD", "Users", "roey", "Desktop", "New Folder With Items", ...(one ? [one.name] : [])];
  let cx = 15;
  const path = crumbs
    .map((crumb, i) => {
      const x = cx;
      cx += 17 + estimateWidth(crumb, 11.5) + 14;
      return `<g transform="translate(${f(x)} 566)"><rect class="${i === 5 ? "fd-doc" : "fd-crumb-icon"}" width="12" height="10" rx="1.5"/><text class="fd-crumb" x="17" y="10">${esc(crumb)}</text>${i < crumbs.length - 1 ? `<text class="fd-crumb" x="${f(17 + estimateWidth(crumb, 11.5) + 4)}" y="10">›</text>` : ""}</g>`;
    })
    .join("");
  return `
  <g transform="translate(${win.x} ${win.y}) scale(${win.scale})">
    <rect class="fd-window" width="${width}" height="${height}" rx="26" filter="url(#${id}-window-shadow)"/>
    <rect class="fd-window-edge" x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="25.5"/>
    <path class="fd-inspector" d="M679 0h214a26 26 0 0 1 26 26v561a26 26 0 0 1-26 26H679z"/>
    <path class="fd-f-divider" d="M679.5 0v613"/>
    <circle class="fd-light fd-light--close" cx="25" cy="26" r="6.5"/>
    <circle class="fd-light fd-light--min" cx="48" cy="26" r="6.5"/>
    <circle class="fd-light fd-light--max" cx="71" cy="26" r="6.5"/>
    <rect class="fd-win-pill" x="96" y="8" width="74" height="36" rx="18" filter="url(#${id}-pill-shadow)"/>
    <path class="fd-win-icon" d="M118 19 112 26l6 7M149 19l6 7-6 7"/>
    <path class="fd-folder" d="M182 20h6l2 2h8v11h-16z"/>
    <text class="fd-win-title" x="201" y="32">New Folder With Items</text>
    <rect class="fd-win-pill" x="514" y="8" width="150" height="36" rx="18" filter="url(#${id}-pill-shadow)"/>
    <rect class="fd-win-pill-on" x="554" y="12" width="34" height="28" rx="14"/>
    <g class="fd-win-icon"><rect x="529" y="19" width="6" height="6" rx="1"/><rect x="538" y="19" width="6" height="6" rx="1"/><rect x="529" y="28" width="6" height="6" rx="1"/><rect x="538" y="28" width="6" height="6" rx="1"/>
      <path d="M565 20h12M565 26h12M565 32h12"/><rect x="599" y="19" width="17" height="15" rx="2"/><path d="M604.7 19v15M610.3 19v15"/><rect x="634" y="19" width="18" height="11" rx="2"/><path d="M634 33h18"/></g>
    <rect class="fd-win-pill" x="682" y="8" width="50" height="36" rx="18" filter="url(#${id}-pill-shadow)"/>
    <g class="fd-win-icon"><path d="M690 21h4M696 21h4M702 21h4M690 26h4M696 26h4M702 26h4M690 31h4M696 31h4M702 31h4M712 24l3 3 3-3"/></g>
    <rect class="fd-win-pill" x="740" y="8" width="110" height="36" rx="18" filter="url(#${id}-pill-shadow)"/>
    <g class="fd-win-icon"><path d="M757 17v11M753 21l4-4 4 4M752 24h-2v10h14V24h-2"/><path d="M786 18h8l7 7-8 8-7-7z"/><circle cx="789.5" cy="21.5" r="1.2"/></g>
    <g class="fd-win-dots"><circle cx="824" cy="26" r="1.7"/><circle cx="831" cy="26" r="1.7"/><circle cx="838" cy="26" r="1.7"/></g>
    <circle class="fd-win-pill" cx="893" cy="26" r="18" filter="url(#${id}-pill-shadow)"/>
    <g class="fd-win-icon"><circle cx="891" cy="24" r="6"/><path d="M895.5 28.5 900 33"/></g>
    <text class="fd-f-head" x="47" y="69">Name</text>
    <path class="fd-win-icon" d="M254 68l3.5-3.5 3.5 3.5"/>
    <path class="fd-f-colsep" d="M270.5 59v14M451.5 59v14M548.5 59v14"/>
    <text class="fd-f-head" x="278" y="69">Date Modified</text>
    <text class="fd-f-head" x="458" y="69">Size</text>
    <text class="fd-f-head" x="556" y="69">Kind</text>
    <path class="fd-f-divider" d="M0 79.5h679"/>
    ${stripes}
    ${rows}
    <path class="fd-f-divider" d="M0 558.5h679M0 584.5h679"/>
    ${path}
    <text class="fd-f-status" x="339" y="604" text-anchor="middle">${esc(state.status)}</text>
    <rect class="fd-scroller" x="905" y="56" width="6" height="${height - 116}" rx="3"/>
    ${inspector}
  </g>`;
};

/* ------------------------------------------------------------------ */
/* Finbar panel                                                         */
/* ------------------------------------------------------------------ */

export const WIDTH = 640;
export const HEADER = 53;
export const FOOTER = 29;
const LIST_ROW = 42;
const LIST_INSET = 10;
const LIST_FADE = 32;
const MAX_NUMBERS = 9;

const appIcons = { finder: finderIcon, notes: notesIcon, safari: safariIcon };

const symbol = (name: keyof typeof symbols, cls: string, cx: number, cy: number, scale = 1) =>
  `<path class="${cls}" transform="translate(${f(cx)} ${f(cy)}) scale(${scale.toFixed(3)})" d="${symbols[name].path}"/>`;

const rowIcon = (row: Row, slotX: number, cy: number, slot: number) => {
  const name = (["menu", "item", "script", "submenu"] as const)[row.i ?? 1];
  const { width, path } = symbols[name];
  const isNarrow = name === "item" && slot === LIST_ROW;
  const cx = slotX + slot / 2 - (isNarrow ? 0.5 : name === "submenu" ? 1 : 0);
  return `<path class="fd-icon" transform="translate(${f(cx)} ${f(cy)}) scale(${(slot / (isNarrow ? 19 : width)).toFixed(3)} ${(slot / width).toFixed(3)})" d="${path}"/>`;
};

const titleSpans = (row: Row) => {
  const chars = [...(row.t ?? "")];
  const matched = new Set(row.m ?? []);
  if (matched.size === 0) return esc(row.t ?? "");
  let out = "";
  let run = "";
  let runMatched = false;
  const flush = () => {
    if (!run) return;
    out += runMatched ? `<tspan class="fd-match">${esc(run)}</tspan>` : esc(run);
    run = "";
  };
  chars.forEach((ch, i) => {
    const m = matched.has(i);
    if (m !== runMatched) {
      flush();
      runMatched = m;
    }
    run += ch;
  });
  flush();
  return out;
};

/** Where each row of the panel's list sits, and how tall the panel gets. */
export const layoutRows = (rows: Row[], outline: boolean, maxHeight: number) => {
  const rowH = () => (outline ? 24 : LIST_ROW);
  type Placed = { row: Row; index: number; y: number; baseline?: number };
  const placed: Placed[] = [];
  let y = HEADER;
  rows.forEach((row, index) => {
    if (row.h) {
      const first = placed.length === 0;
      y += first ? 26 : 36;
      placed.push({ row, index, y, baseline: y - 3 });
    } else {
      if (placed.length === 0) y += LIST_INSET;
      placed.push({ row, index, y });
      y += rowH();
    }
  });
  const content = y - HEADER;
  const height = Math.min(maxHeight, HEADER + content + LIST_INSET + FOOTER);
  return { placed, content, height, rowH };
};

const DIGIT_WIDTHS = [7.2, 5.5, 6.6, 6.9, 7.2, 6.9, 7.1, 6.3, 7.1, 7.1];
const BADGE = { width: 54, height: 18 };

const badge = (x: number, cy: number, body: string) =>
  `<g class="fd-badge"><rect x="${f(x)}" y="${f(cy - BADGE.height / 2)}" width="${BADGE.width}" height="${BADGE.height}" rx="${BADGE.height / 2}"/>${body}</g>`;

const applePath =
  "M11.6 9c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.7 0-1.7-.8-2.7-.8C3.2 4.2 1.9 5 1.2 6.2-.3 8.8.8 12.7 2.3 14.8c.7 1 1.5 2.2 2.6 2.1 1-.04 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.6 1.1 0 1.8-1 2.5-2.1.8-1.2 1.1-2.3 1.1-2.4 0 0-2.2-.8-2.2-3.3ZM9.6 2.9C10.2 2.2 10.6 1.2 10.5.2 9.6.3 8.6.8 8 1.5c-.5.6-1 1.6-.9 2.5 1 .1 1.9-.5 2.5-1.1Z";

export const renderPanel = (
  id: string,
  scene: Scene,
  frame: Frame,
  backdrop: string,
  caretOn = true,
) => {
  const { timeline } = scene;
  const outline = Boolean(frame.o);
  const rows = (frame.r ?? []).map((i) => timeline.rows[i]!);
  const { placed, content, height, rowH } = layoutRows(rows, outline, scene.panel.maxHeight);
  const scroll = (frame.sc ?? 0) * 24;
  const listBottom = height - FOOTER;

  const selected = frame.sel;
  const numbers = new Map(
    frame.n ? placed.filter(({ row }) => !row.h).slice(0, MAX_NUMBERS).map(({ index }, i) => [index, i + 1]) : [],
  );
  const items = placed
    .map(({ row, index, y: top, baseline }) => {
      const ty = top - scroll;
      if (row.h) {
        return `<text class="fd-section" x="27" y="${f(baseline! - scroll)}">${esc(row.h)}</text>`;
      }
      const h = rowH();
      if (ty + h < HEADER - 40 || ty > listBottom + 40) return "";
      const on = selected === index;
      const indent = outline ? (row.d ?? 0) * 13 : 0;
      const slotX = 25 + indent;
      const cy = ty + h / 2;
      const titleX = slotX + h + 20;
      const titleCy = row.s && !outline ? ty + 12 : cy;
      const titleY = titleCy + 5;
      const parts: string[] = [];
      if (on) parts.push(`<rect class="fd-sel" x="8" y="${f(ty)}" width="624" height="${h}" rx="8"/>`);
      if (outline && row.o) {
        const dx = 18.5 + indent;
        parts.push(
          row.o === "e"
            ? `<path class="fd-chevron" d="M${f(dx - 4.1)} ${f(cy - 2)}l3.6 3.7 3.6-3.7"/>`
            : `<path class="fd-chevron" d="M${f(dx - 1.4)} ${f(cy - 3.9)}l3.7 3.6-3.7 3.6"/>`,
        );
      }
      parts.push(rowIcon(row, slotX, cy, h));
      const number = numbers.get(index);
      if (number) {
        const size = h - 4;
        const fontSize = Math.min(15, Math.max(11, Math.floor(size * 0.52)));
        parts.push(
          `<g class="fd-number"><rect x="${f(slotX + 2)}" y="${f(ty + 2)}" width="${size}" height="${size}" rx="${f(Math.min(6, size * 0.25))}"/><rect class="fd-number-edge" x="${f(slotX + 2.5)}" y="${f(ty + 2.5)}" width="${size - 1}" height="${size - 1}" rx="${f(Math.min(6, size * 0.25) - 0.5)}"/><text x="${f(slotX + h / 2)}" y="${f(cy + fontSize * 0.355)}" font-size="${fontSize}" text-anchor="middle">${number}</text></g>`,
        );
      }
      if (row.k) parts.push(`<text class="fd-title" x="${f(titleX - 10)}" y="${f(titleY)}" text-anchor="middle">✓</text>`);
      const isApple = row.i === 0 && row.t === "Apple";
      parts.push(
        isApple
          ? `<path class="fd-apple" transform="translate(${f(titleX + 0.4)} ${f(titleCy - 5.6)}) scale(0.61)" d="${applePath}"/>`
          : `<text class="fd-title" data-title x="${f(titleX)}" y="${f(titleY)}">${titleSpans(row)}</text>`,
      );
      if (row.s && !outline) parts.push(`<text class="fd-subtitle" x="${f(titleX)}" y="${f(ty + 35)}">${esc(row.s)}</text>`);
      if (row.c !== undefined) {
        const label = String(row.c);
        const w = Math.ceil(8 + [...label].reduce((sum, digit) => sum + DIGIT_WIDTHS[Number(digit)]!, 0));
        const x = titleX + (isApple ? 9 : estimateWidth(row.t ?? "", 13)) + 4;
        parts.push(
          `<g class="fd-count"${isApple ? "" : " data-after-title"} transform="translate(${f(x)} 0)"><rect y="${f(titleCy - 9)}" width="${w}" height="18" rx="${f(Math.min(w, 18) / 2)}"/><text x="${f(w / 2)}" y="${f(titleCy + 4)}" text-anchor="middle">${label}</text></g>`,
        );
      }
      let badgeX = 564;
      if (row.e) {
        parts.push(badge(badgeX, cy, `<text x="${badgeX + 27}" y="${f(cy + 4)}" text-anchor="middle">${esc(row.e)}</text>`));
        badgeX -= 58;
      }
      if (row.r) parts.push(badge(badgeX, cy, symbol("clock", "fd-clock", badgeX + 26.5, cy, 0.93)));
      return `<g class="fd-row${on ? " fd-row--on" : ""}${row.x ? " fd-row--off" : ""}">${parts.join("")}</g>`;
    })
    .join("");

  // Header
  const query = frame.q ?? "";
  let fieldX = 60;
  let scopeMarkup = "";
  if (frame.s) {
    const tokenW = estimateWidth(frame.s, 9.5) + 14.5;
    scopeMarkup = `
      <g class="fd-scope"><rect class="fd-scope-field" x="60" y="14" width="${f(107.5 + tokenW)}" height="24" rx="4"/>${symbol("clear", "fd-scope-x", 71.5, 26)}
      <text class="fd-scope-label" x="87" y="30">Searching in:</text>
      <rect class="fd-token" x="163.5" y="18" width="${f(tokenW)}" height="16" rx="4"/>
      <text class="fd-token-text" x="${f(163.5 + tokenW / 2)}" y="29.8" text-anchor="middle">${esc(frame.s)}</text></g>`;
    fieldX = 175.5 + tokenW;
  }
  const queryWidth = estimateWidth(query, 13);
  const field = query
    ? `<text class="fd-query" data-query x="${fieldX}" y="31">${esc(query)}</text>`
    : `<text class="fd-placeholder" x="${fieldX}" y="31">Search</text>`;
  const caret = `<rect class="fd-caret${caretOn ? "" : " fd-caret--off"}" data-caret x="${f(query ? fieldX + queryWidth + 1 : fieldX - 1.5)}" y="17" width="1.6" height="19"/>`;
  const clear = frame.x
    ? symbol("clear", "fd-clear", 503.5, 26.5)
    : "";
    const toggles = `
    <rect class="fd-seg" x="523" y="14" width="55" height="24" rx="6"/>
    <rect class="fd-seg-on" x="${outline ? 549 : 523}" y="14" width="${outline ? 29 : 26}" height="24" rx="6"/>
    ${symbol("list", `fd-seg-icon${outline ? "" : " fd-seg-icon--on"}`, 536, 26)}
    ${symbol("outline", `fd-seg-icon${outline ? " fd-seg-icon--on" : ""}`, 563.5, 26)}
    ${symbol("more", "fd-more", 596.5, 26)}${symbol("chevron", "fd-more fd-more-chevron", 610.5, 26.2, 0.65)}`;

  const [first = "", ...rest] = (frame.fl ?? "").split("›").map((crumb) => esc(crumb.trim()));
  const isApplePath = first === "Apple";
  const crumbs = [isApplePath ? "" : first, ...rest]
    .join(`<tspan class="fd-crumb-sep" dx="5.5">›</tspan><tspan dx="3.7">&#8203;</tspan>`);
  const visible = listBottom - HEADER;
  const overflow = content + LIST_INSET - visible;
  const fadeTop = Math.min(1, Math.max(0, scroll) / LIST_FADE);
  const fadeBottom = Math.min(1, Math.max(0, overflow - scroll) / LIST_FADE);
  const fadeEnd = LIST_FADE / visible;

  const { x, y: py, scale } = scene.panel;
  return `
  <g class="fd-panel" data-height="${f(height)}" transform="translate(${f(x)} ${f(py)}) scale(${f(scale)})">
    <clipPath id="${id}-clip"><rect width="${WIDTH}" height="${f(height)}" rx="16"/></clipPath>
    <linearGradient id="${id}-fade" x2="0" y2="1">
      <stop stop-color="#fff" stop-opacity="${f(1 - fadeTop)}"/><stop offset="${fadeEnd.toFixed(3)}" stop-color="#fff"/>
      <stop offset="${(1 - fadeEnd).toFixed(3)}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${f(1 - fadeBottom)}"/>
    </linearGradient>
    <mask id="${id}-list" maskUnits="userSpaceOnUse" x="0" y="${HEADER}" width="${WIDTH}" height="${f(visible)}"><rect y="${HEADER}" width="${WIDTH}" height="${f(visible)}" fill="url(#${id}-fade)"/></mask>
    <rect class="fd-panel-shadow" width="${WIDTH}" height="${f(height)}" rx="16" filter="url(#${id}-window-shadow)"/>
    <g clip-path="url(#${id}-clip)">
      <g transform="scale(${f(1 / scale)}) translate(${f(-x)} ${f(-py)})" filter="url(#${id}-backdrop)">${backdrop}</g>
      <rect class="fd-material" width="${WIDTH}" height="${f(height)}"/>
      <image href="${appIcons[timeline.app].src}" x="23" y="13" width="26" height="26"/>
      ${scopeMarkup}${field}${caret}${clear}${toggles}
      <path class="fd-hairline" d="M0 ${HEADER - 0.5}H${WIDTH}"/>
      <g mask="url(#${id}-list)">${items}</g>
      <path class="fd-hairline" d="M0 ${f(listBottom + 0.5)}H${WIDTH}"/>
      ${isApplePath ? `<path class="fd-footer" transform="translate(24.4 ${f(height - 19.9)}) scale(0.61)" d="${applePath}"/>` : ""}
      <text class="fd-footer" x="${isApplePath ? 33 : 24}" y="${f(height - 9.5)}" >${crumbs}</text>
      <text class="fd-footer-right" x="620" y="${f(height - 10)}" text-anchor="end">${esc(frame.fr ?? "")}</text>
    </g>
    <rect class="fd-panel-edge" x="0.5" y="0.5" width="${WIDTH - 1}" height="${f(height - 1)}" rx="15.5"/>
  </g>`;
};

const MENU_ROW = 24;
const MENU_SEPARATOR = 11;
const MENU_PAD = 5;

const menuRowTop = (items: ContextMenuItem[], index: number) =>
  items
    .slice(0, index)
    .reduce((y, item) => y + (item === "separator" ? MENU_SEPARATOR : MENU_ROW), MENU_PAD);

const renderMenu = (
  id: string,
  menu: { x: number; y: number; width: number; items: ContextMenuItem[]; open?: number },
  backdrop: string,
) => {
  const { x, y, width, items, open } = menu;
  const height = menuRowTop(items, items.length) + MENU_PAD;
  const titleX = items.some((item) => item !== "separator" && item.icon) ? 36 : 16;
  const rows = items
    .map((item, index) => {
      const top = menuRowTop(items, index);
      if (item === "separator") {
        return `<path class="fd-hairline" d="M16 ${top + MENU_SEPARATOR / 2}H${width - 16}"/>`;
      }
      const cy = top + MENU_ROW / 2;
      const on = index === open;
      const icon =
        item.icon === "clock"
          ? `<g class="fd-menu-line"><circle cx="22" cy="${cy}" r="5.8"/><path d="M22 ${cy - 3.4}V${cy}H19.4"/></g>`
          : item.icon === "script"
            ? symbol("script", "fd-menu-icon", 22, cy)
            : "";
      return `<g class="${on ? "fd-menu-row--on" : ""}">
        ${on ? `<rect class="fd-menu-sel" x="5" y="${top}" width="${width - 10}" height="${MENU_ROW}" rx="8"/>` : ""}
        ${icon}
        <text class="fd-title" x="${titleX}" y="${cy + 4.6}">${esc(item.title)}</text>
        ${item.key ? `<text class="fd-menu-key" x="${width - 16}" y="${cy + 4.6}" text-anchor="end">${esc(item.key)}</text>` : ""}
        ${item.submenu ? `<path class="fd-menu-line" d="M${width - 19} ${cy - 3.8}l3.8 3.8-3.8 3.8"/>` : ""}
      </g>`;
    })
    .join("");
  return `
  <g transform="translate(${x} ${y})">
    <clipPath id="${id}-clip"><rect width="${width}" height="${height}" rx="13"/></clipPath>
    <filter id="${id}-shadow" filterUnits="userSpaceOnUse" x="-80" y="-80" width="${width + 160}" height="${height + 180}">
      <feDropShadow class="fd-shadow" dx="0" dy="10" stdDeviation="16"/>
    </filter>
    <rect class="fd-panel-shadow" width="${width}" height="${height}" rx="13" filter="url(#${id}-shadow)"/>
    <g clip-path="url(#${id}-clip)">
      <g transform="translate(${-x} ${-y})" filter="url(#${id}-backdrop)">${backdrop}</g>
      <rect class="fd-menu-material" width="${width}" height="${height}"/>
    </g>
    <rect class="fd-menu-edge" x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="12.5"/>
    ${rows}
  </g>`;
};

export const renderContextMenu = (id: string, menu: ContextMenu, backdrop: string) => {
  const rowTop = menu.y + menuRowTop(menu.items, menu.open);
  const submenu = { ...menu.submenu, x: menu.x + menu.width - 3, y: rowTop - MENU_PAD };
  return `
  ${renderDefs(`${id}-menu`)}${renderDefs(`${id}-submenu`)}
  ${renderMenu(`${id}-menu`, menu, backdrop)}
  ${renderMenu(`${id}-submenu`, submenu, backdrop)}
  ${menu.pointer ? `<path class="fd-pointer" transform="translate(${menu.x + menu.pointer.x} ${rowTop + menu.pointer.y})" d="M0 0V17.2L3.9 13.6L6.5 19.6L9.3 18.4L6.7 12.5H12.2Z"/>` : ""}`;
};

const MENU_BAR = 30;
const MENU_BAR_GAP = 22;

export const renderMenuBar = (id: string, { titles, open, menu }: MenuBar, backdrop: string) => {
  let x = 54;
  let openX = 0;
  const labels = titles
    .map((title, index) => {
      const width = estimateWidth(title, 13, index ? 400 : 700);
      const left = x;
      x += width + MENU_BAR_GAP;
      const on = title === open;
      if (on) openX = left - MENU_BAR_GAP / 2;
      return `${on ? `<rect class="fd-bar-open" x="${f(left - MENU_BAR_GAP / 2)}" y="3" width="${f(width + MENU_BAR_GAP)}" height="${MENU_BAR - 6}" rx="12"/>` : ""}
      <text class="fd-title${index ? "" : " fd-bar-app"}" x="${f(left + width / 2)}" y="${MENU_BAR / 2 + 4.6}" text-anchor="middle">${esc(title)}</text>`;
    })
    .join("");
  const bar = `
  <clipPath id="${id}-bar"><rect width="1080" height="${MENU_BAR}"/></clipPath>
  <g clip-path="url(#${id}-bar)">
    <g filter="url(#${id}-backdrop)">${backdrop}</g>
    <rect class="fd-menu-material" width="1080" height="${MENU_BAR}"/>
  </g>
  <path class="fd-bar-apple" transform="translate(21 6.5)" d="${applePath}"/>
  ${labels}`;
  return bar + renderContextMenu(id, { ...menu, x: Math.round(openX), y: MENU_BAR + 3 }, backdrop);
};

/** Correct estimated text positions with real measurements (browser only). */
export const refine = (root: SVGElement) => {
  root.querySelectorAll<SVGGElement>("[data-after-title]").forEach((count) => {
    const title = count.parentElement?.querySelector<SVGTextElement>("[data-title]");
    if (!title) return;
    const x = Number(title.getAttribute("x")) + Math.ceil(title.getComputedTextLength()) + 4;
    count.setAttribute("transform", `translate(${f(x)} 0)`);
  });
  const query = root.querySelector<SVGTextElement>("[data-query]");
  const caret = root.querySelector<SVGRectElement>("[data-caret]");
  if (query && caret) {
    caret.setAttribute("x", f(Number(query.getAttribute("x")) + query.getComputedTextLength() + 1));
  }
};
