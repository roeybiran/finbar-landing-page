// Renders the Finbar demo scenes (wallpaper, host window and the Finbar
// panel) as SVG markup. Used at build time for the still frame and in the
// browser to play the timeline. All coordinates are in the recording's
// 1080 × 1080 pixel space.

export type Row = {
  h?: string; // section header title
  t?: string; // item title
  i?: 0 | 1 | 2; // icon: menu, menu item (default), script
  m?: number[]; // matched character indices
  s?: string; // subtitle
  c?: number; // child count
  d?: number; // outline depth
  o?: "c" | "e"; // disclosure
  k?: 1; // checked
  x?: 1; // disabled
  e?: string; // key equivalent
  q?: number; // quick key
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

export type NotesState = {
  t: number;
  date: string;
  selected: boolean;
  style?: "bold" | "highlight";
  align?: "right";
  inactive?: boolean; // selection shown in the inactive colour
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

export type NotesWindow = {
  kind: "notes";
  x: number;
  y: number;
  scale: number;
  width: number;
  height: number;
  title: string;
  lines: string[];
  compactToolbar?: boolean;
  states: NotesState[];
};

export type FinderWindow = {
  kind: "finder";
  x: number;
  y: number;
  scale: number;
  states: FinderState[];
};

export type Scene = {
  id: string;
  label: string;
  panel: { x: number; y: number; scale: number; maxHeight: number };
  wallpaper: { scale: number; x: number; y: number };
  host: NotesWindow | FinderWindow;
  poster: number; // ms of the still frame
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

export const renderWallpaper = (id: string, w: Scene["wallpaper"]) => `
  <g transform="translate(${f(w.x)} ${f(w.y)}) scale(${f(w.scale)})">
    <rect width="1080" height="1080" fill="url(#${id}-sky)"/>
    <g filter="url(#${id}-soft)">
      <path class="fd-wave-deep" d="M-80 470C80 400 260 380 470 420S860 500 1160 430V1160H-80Z"/>
      <path class="fd-wave-light" d="M-80 440C40 420 140 440 230 500S280 600 200 660 20 700-80 700Z"/>
      <path class="fd-wave-light" d="M1160 470C1020 480 900 560 900 640S1060 700 1160 660Z"/>
      <ellipse class="fd-wave-navy" cx="560" cy="1010" rx="300" ry="250"/>
      <ellipse class="fd-wave-pale" cx="90" cy="960" rx="260" ry="190"/>
      <ellipse class="fd-wave-pale" cx="1010" cy="950" rx="230" ry="210"/>
    </g>
    <path class="fd-streak" d="M-20 455C70 478 160 508 236 538" filter="url(#${id}-soft-small)"/>
  </g>`;

export const renderDefs = (id: string) => `
  <defs>
    <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop class="fd-sky-0" offset="0"/>
      <stop class="fd-sky-1" offset="0.2"/>
      <stop class="fd-sky-2" offset="0.3"/>
      <stop class="fd-sky-3" offset="0.37"/>
      <stop class="fd-sky-4" offset="0.46"/>
      <stop class="fd-sky-5" offset="1"/>
    </linearGradient>
    <filter id="${id}-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="${id}-soft-small" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="1.5"/></filter>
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

const notesToolbarIcons = (compact: boolean) => {
  const aa = (x: number) =>
    `<text class="fd-win-icon-text" x="${x}" y="31" text-anchor="middle">Aa</text>`;
  const checklist = (x: number) =>
    `<g class="fd-win-icon" transform="translate(${x} 25)"><circle cx="-5" cy="-4.5" r="2.6"/><circle cx="-5" cy="4.5" r="2.6"/><path d="M0 -4.5h9M0 4.5h9M-7 -4.8l1.6 1.6 3-3.4"/></g>`;
  const table = (x: number) =>
    `<g class="fd-win-icon" transform="translate(${x} 25)"><rect x="-9" y="-7" width="18" height="14" rx="2"/><path d="M-9 -2.3h18M-9 2.3h18M-2 -2.3v9.3"/></g>`;
  const clip = (x: number) =>
    `<g class="fd-win-icon" transform="translate(${x} 25) rotate(40)"><path d="M3 -6v10a4 4 0 0 1-8 0v-12a2.6 2.6 0 0 1 5.2 0v11.5a1.2 1.2 0 0 1-2.4 0V-6"/></g>`;
  const sparkle = (x: number) =>
    `<g class="fd-win-icon" transform="translate(${x} 25)"><circle r="7.5" stroke-dasharray="3 2"/><path d="M-1 -3 5 3"/></g>`;
  if (compact) {
    return `
      <rect class="fd-win-pill" x="258" y="7" width="140" height="36" rx="18" filter="url(#ID-pill-shadow)"/>
      ${aa(278)}${checklist(316)}${table(357)}${clip(395)}
      <circle class="fd-win-pill" cx="474" cy="25" r="18" filter="url(#ID-pill-shadow)"/>
      <path class="fd-win-icon" d="M468 19.5l5.5 5.5-5.5 5.5M475 19.5l5.5 5.5-5.5 5.5"/>`;
  }
  return `
    <rect class="fd-win-pill" x="294" y="7" width="194" height="36" rx="18" filter="url(#ID-pill-shadow)"/>
    ${aa(315)}${checklist(354)}${table(394)}${clip(433)}${sparkle(470)}
    <rect class="fd-win-pill" x="506" y="7" width="125" height="36" rx="18" filter="url(#ID-pill-shadow)"/>
    <g class="fd-win-icon" transform="translate(526 25)"><path d="M-3 3-7 7a3.5 3.5 0 0 1-5-5l4-4M3 -3l4-4a3.5 3.5 0 0 1 5 5l-4 4M-3 3l6-6"/><circle cx="5" cy="5" r="4.5"/></g>
    <g class="fd-win-icon" transform="translate(569 25)"><path d="M0 -9v12M-4.5 -5 0 -9.5 4.5 -5M-5 -2h-2.5v11h15V-2H5"/></g>
    <g class="fd-win-dots"><circle cx="606" cy="25" r="1.7"/><circle cx="613" cy="25" r="1.7"/><circle cx="620" cy="25" r="1.7"/></g>`;
};

/** The Notes window frame: background, traffic lights, title and toolbar. */
export const renderNotesChrome = (
  id: string,
  width: number,
  height: number,
  title: string,
  compact = false,
) => `
    <rect class="fd-window" width="${width}" height="${height}" rx="26" filter="url(#${id}-window-shadow)"/>
    <rect class="fd-window-edge" x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="25.5"/>
    <circle class="fd-light fd-light--close" cx="25" cy="25" r="6.5"/>
    <circle class="fd-light fd-light--min" cx="48" cy="25" r="6.5"/>
    <circle class="fd-light fd-light--max" cx="71" cy="25" r="6.5"/>
    <text class="fd-win-title" x="108" y="30.5">${esc(title)}</text>
    ${notesToolbarIcons(compact).replace(/ID/g, id)}`;

export const renderNotes = (id: string, win: NotesWindow, state: NotesState) => {
  const { width, height } = win;
  const lineHeight = 17;
  const firstBaseline = 95.5;
  const signatureBaseline = firstBaseline + (win.lines.length - 1) * lineHeight + 34;
  const signature = "— Steve Jobs";
  const sigWeight = state.style ? 700 : 400;
  const sigWidth = estimateWidth(signature, 13, sigWeight);
  const sigX = state.align === "right" ? width - 23 - sigWidth : 22;
  const selection = state.selected
    ? `<rect class="fd-notes-selection${state.inactive ? " fd-notes-selection--inactive" : ""}" data-fit-sig x="${f(sigX)}" y="${f(signatureBaseline - 11.5)}" width="${f(sigWidth)}" height="15.5"/>`
    : "";
  const highlight =
    state.style === "highlight"
      ? `<rect class="fd-notes-highlight" data-fit-sig x="${f(sigX)}" y="${f(signatureBaseline - 11.5)}" width="${f(sigWidth)}" height="15.5"/>`
      : "";
  return `
  <g transform="translate(${f(win.x)} ${f(win.y)}) scale(${f(win.scale)})">
    ${renderNotesChrome(id, width, height, win.title, Boolean(win.compactToolbar))}
    <text class="fd-notes-date" x="${f(width / 2 - 9)}" y="71" text-anchor="middle">${esc(state.date)}</text>
    ${highlight}${selection}
    <g class="fd-notes-body">
      ${win.lines.map((line, i) => `<text x="22" y="${f(firstBaseline + i * lineHeight)}">${esc(line)}</text>`).join("")}
    </g>
    <text class="fd-notes-signature${state.style === "highlight" ? " fd-notes-signature--highlight" : ""}" data-sig x="${f(sigX)}" y="${f(signatureBaseline)}"${state.align === "right" ? ` data-align-right="${width - 23}"` : ""} font-weight="${sigWeight}">${signature}</text>
    <rect class="fd-scroller" x="${width - 14}" y="56" width="6" height="${height - 76}" rx="3"/>
  </g>`;
};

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
export const HEADER = 51;
export const FOOTER = 29;
const bolt = "M2.6 -6.6-3.6 1h3.6L-1.6 6.6 4.6-1H1z";

const appIcon = (app: Timeline["app"]) => {
  if (app === "finder") {
    return `<g transform="translate(22 12)">
      <rect width="28" height="28" rx="6.5" class="fd-finder-left"/>
      <path class="fd-finder-right" d="M14 0h7.5A6.5 6.5 0 0 1 28 6.5v15a6.5 6.5 0 0 1-6.5 6.5H14c-1.5-4-2-8.5-1.6-14h3c0-5 .6-10 1.6-14z"/>
      <path class="fd-finder-face" d="M8 8v3M20 8v3M7 18c4 3 10 3 14 0"/>
    </g>`;
  }
  return `<g transform="translate(22 12)">
    <rect width="28" height="28" rx="6.5" class="fd-notes-icon"/>
    <path class="fd-notes-icon-top" d="M6.5 0h15A6.5 6.5 0 0 1 28 6.5V8H0V6.5A6.5 6.5 0 0 1 6.5 0z"/>
    <path class="fd-notes-icon-lines" d="M3 13.5h22M3 18.5h22M3 23.5h22"/>
  </g>`;
};

const rowIcon = (row: Row, x: number, cy: number, outline: boolean) => {
  const w = outline ? 21 : 35;
  const h = outline ? 15 : 28;
  const left = x;
  const top = cy - h / 2;
  if (row.i === 2) {
    const s = outline ? 16 : 30;
    return `<g class="fd-icon fd-icon--script"><rect x="${f(left + (w - s) / 2)}" y="${f(cy - s / 2)}" width="${s}" height="${s}" rx="${outline ? 3 : 6}"/><text x="${f(left + w / 2 + 0.6)}" y="${f(cy + (outline ? 4.2 : 7.4))}" text-anchor="middle" font-size="${outline ? 12 : 21}">{}</text></g>`;
  }
  if (row.i === 0) {
    return `<g class="fd-icon fd-icon--menu"><rect x="${f(left + 1)}" y="${f(top + 1)}" width="${w - 2}" height="${h - 2}" rx="${outline ? 2.5 : 5}"/><path d="M${f(left + 1)} ${f(top + (outline ? 4.5 : 7.5))}h${w - 2}"/></g>`;
  }
  // menu item: pale tile with a highlighted bar
  const barY = cy - (outline ? 1.3 : 2.4);
  return `<g class="fd-icon fd-icon--item"><rect class="fd-icon-tile" x="${f(left + 1)}" y="${f(top + 1)}" width="${w - 2}" height="${h - 2}" rx="${outline ? 2.5 : 5}"/>
    <path class="fd-icon-line" d="M${f(left + w * 0.24)} ${f(top + h * 0.24)}h${f(w * 0.32)}M${f(left + w * 0.24)} ${f(top + h * 0.78)}h${f(w * 0.32)}"/>
    <rect class="fd-icon-bar" x="${f(left + w * 0.16)}" y="${f(barY)}" width="${f(w * 0.68)}" height="${outline ? 2.8 : 5}" rx="${outline ? 1 : 1.6}"/></g>`;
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
  const rowH = () => (outline ? 24 : 42);
  type Placed = { row: Row; index: number; y: number; baseline?: number };
  const placed: Placed[] = [];
  let y = HEADER;
  rows.forEach((row, index) => {
    if (row.h) {
      const first = placed.length === 0;
      y += first ? 27 : 36;
      placed.push({ row, index, y, baseline: y - 1.5 });
    } else {
      if (placed.length === 0) y += 12;
      placed.push({ row, index, y });
      y += rowH();
    }
  });
  const content = y - HEADER;
  const height = Math.min(maxHeight, HEADER + content + 17 + FOOTER);
  return { placed, content, height, rowH };
};

const pill = (cls: string, x: number, cy: number, w: number, h: number, body: string) =>
  `<g class="${cls}"><rect x="${f(x)}" y="${f(cy - h / 2)}" width="${w}" height="${h}" rx="${h / 2}"/>${body}</g>`;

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
  const items = placed
    .map(({ row, index, y: top, baseline }, k) => {
      const ty = top - scroll;
      if (row.h) {
        return `<text class="fd-section" x="27" y="${f(baseline! - scroll)}">${esc(row.h)}</text>`;
      }
      const h = rowH();
      if (ty + h < HEADER - 40 || ty > listBottom + 40) return "";
      const on = selected === index;
      const next = placed[k + 1];
      const nextOn = next && selected === next.index;
      const depth = row.d ?? 0;
      const indent = outline ? depth * 13.5 : 0;
      const cy = ty + h / 2;
      const titleX = outline ? 69 + indent : 87;
      const titleY = outline ? ty + 16.5 : row.s ? ty + 16.5 : ty + 26.5;
      const parts: string[] = [];
      if (on) parts.push(`<rect class="fd-sel" x="10" y="${f(ty + (outline ? 0.5 : 0))}" width="607" height="${outline ? 23 : 42}" rx="${outline ? 6 : 10}"/>`);
      else if (next && !next.row.h && !nextOn) {
        const lineX = outline ? 28 + indent : 25;
        parts.push(`<path class="fd-row-sep" d="M${f(lineX)} ${f(ty + h - 0.5)}H611"/>`);
      }
      if (outline && row.o) {
        const dx = 18 + indent;
        parts.push(
          row.o === "e"
            ? `<path class="fd-chevron" d="M${f(dx - 4)} ${f(cy - 2)}l4 4 4-4"/>`
            : `<path class="fd-chevron" d="M${f(dx - 2)} ${f(cy - 4)}l4 4-4 4"/>`,
        );
      }
      parts.push(rowIcon(row, outline ? 26 + indent : 28, outline ? cy : ty + 21, outline));
      if (row.k) parts.push(`<text class="fd-title" x="${f(titleX - 15)}" y="${f(titleY)}">✓</text>`);
      parts.push(`<text class="fd-title" data-title x="${f(titleX)}" y="${f(titleY)}">${titleSpans(row)}</text>`);
      if (row.s && !outline) parts.push(`<text class="fd-subtitle" x="${f(titleX)}" y="${f(ty + 35)}">${esc(row.s)}</text>`);
      if (row.c !== undefined) {
        const label = String(row.c);
        const w = 6 + label.length * 7;
        const x = titleX + estimateWidth(row.t ?? "", 13) + 5;
        parts.push(
          `<g class="fd-count" data-after-title transform="translate(${f(x)} 0)"><rect y="${f(titleY - 14.5)}" width="${f(w)}" height="17" rx="8.5"/><text x="${f(w / 2)}" y="${f(titleY - 2.1)}" text-anchor="middle">${label}</text></g>`,
        );
      }
      const pillH = outline ? 16 : 18;
      const pillY = outline ? cy : ty + 20.5;
      if (row.q !== undefined) {
        parts.push(
          pill(
            "fd-quick",
            552,
            pillY,
            58,
            pillH,
            `<path transform="translate(571.5 ${f(pillY)}) scale(0.8)" d="${bolt}"/><text x="577" y="${f(pillY + 4)}">⌘${row.q}</text>`,
          ),
        );
      }
      if (row.e) {
        const x = row.q !== undefined ? 487 : 552;
        parts.push(pill("fd-key", x, pillY, 58, pillH, `<text x="${x + 29}" y="${f(pillY + 4)}" text-anchor="middle">${esc(row.e)}</text>`));
      }
      return `<g class="fd-row${on ? " fd-row--on" : ""}${row.x ? " fd-row--off" : ""}">${parts.join("")}</g>`;
    })
    .join("");

  // Header
  const query = frame.q ?? "";
  let fieldX = 60;
  let scopeMarkup = "";
  if (frame.s) {
    const tokenW = estimateWidth(frame.s, 10.5, 500) + 14;
    scopeMarkup = `
      <g class="fd-scope"><rect class="fd-scope-field" x="61" y="15" width="${f(164 + tokenW + 4 - 61)}" height="22" rx="11"/><circle class="fd-scope-x" cx="71" cy="26" r="6.5"/><path class="fd-scope-x-glyph" d="M68.6 23.6l4.8 4.8M73.4 23.6l-4.8 4.8"/>
      <text class="fd-scope-label" x="87" y="30">Searching in:</text>
      <rect class="fd-token" x="164" y="17.5" width="${f(tokenW)}" height="17" rx="4"/>
      <text class="fd-token-text" x="${f(164 + tokenW / 2)}" y="29.6" text-anchor="middle">${esc(frame.s)}</text></g>`;
    fieldX = 164 + tokenW + 10;
  }
  const queryWidth = estimateWidth(query, 13);
  const field = query
    ? `<text class="fd-query" data-query x="${fieldX}" y="31.5">${esc(query)}</text>`
    : `<text class="fd-placeholder" x="${fieldX}" y="31.5">Search</text>`;
  const caret = `<rect class="fd-caret${caretOn ? "" : " fd-caret--off"}" data-caret x="${f(query ? fieldX + queryWidth + 1 : fieldX - 1.5)}" y="17" width="1.6" height="19"/>`;
  const clear = frame.x
    ? `<circle class="fd-clear" cx="506" cy="26" r="7"/><path class="fd-clear-glyph" d="M503.5 23.5l5 5M508.5 23.5l-5 5"/>`
    : "";
  const toggles = `
    <rect class="fd-seg" x="526" y="14" width="52" height="24" rx="6"/>
    <rect class="fd-seg-on" x="${outline ? 552 : 526}" y="14" width="26" height="24" rx="6"/>
    <g class="fd-seg-icon${outline ? "" : " fd-seg-icon--on"}" transform="translate(539 26)"><path d="M-3 -5h8M-3 0h8M-3 5h8"/><circle cx="-6" cy="-5" r="1.1"/><circle cx="-6" cy="0" r="1.1"/><circle cx="-6" cy="5" r="1.1"/></g>
    <g class="fd-seg-icon${outline ? " fd-seg-icon--on" : ""}" transform="translate(565 26)"><path d="M-3.5 -5h9M-0.5 0h6M2.5 5h3"/><circle cx="-6.5" cy="-5" r="1.1"/><circle cx="-3.5" cy="0" r="1.1"/><circle cx="-0.5" cy="5" r="1.1"/></g>
    <g class="fd-more" transform="translate(597 26)"><circle r="7.8"/><circle class="fd-more-dot" cx="-3.4" r="1.1"/><circle class="fd-more-dot" r="1.1"/><circle class="fd-more-dot" cx="3.4" r="1.1"/><path d="M11.5 -1.5l3 3 3-3"/></g>`;

  const footerLeft = (frame.fl ?? "").replace(/\s*›\s*/g, " › ");
  const scroller =
    content + 17 > height - HEADER - FOOTER
      ? `<rect class="fd-scrollbar" x="631" y="${f(HEADER + 6 + ((height - HEADER - FOOTER - 12) * scroll) / (content + 17))}" width="5" height="${f(((height - HEADER - FOOTER - 12) * (height - HEADER - FOOTER)) / (content + 17))}" rx="2.5"/>`
      : "";

  const { x, y: py, scale } = scene.panel;
  return `
  <g class="fd-panel" data-height="${f(height)}" transform="translate(${f(x)} ${f(py)}) scale(${f(scale)})">
    <clipPath id="${id}-clip"><rect width="${WIDTH}" height="${f(height)}" rx="16"/></clipPath>
    <clipPath id="${id}-list"><rect y="${HEADER}" width="${WIDTH}" height="${f(listBottom - HEADER)}"/></clipPath>
    <rect class="fd-panel-shadow" width="${WIDTH}" height="${f(height)}" rx="16" filter="url(#${id}-window-shadow)"/>
    <g clip-path="url(#${id}-clip)">
      <g transform="scale(${f(1 / scale)}) translate(${f(-x)} ${f(-py)})" filter="url(#${id}-backdrop)">${backdrop}</g>
      <rect class="fd-material" width="${WIDTH}" height="${f(height)}"/>
      ${appIcon(timeline.app)}
      ${scopeMarkup}${field}${caret}${clear}${toggles}
      <path class="fd-hairline" d="M0 ${HEADER - 0.5}H${WIDTH}"/>
      <g clip-path="url(#${id}-list)">${items}</g>
      ${scroller}
      <path class="fd-hairline" d="M0 ${f(listBottom + 0.5)}H${WIDTH}"/>
      <text class="fd-footer" x="24" y="${f(height - 9.5)}" xml:space="preserve">${esc(footerLeft)}</text>
      <text class="fd-footer-right" x="620" y="${f(height - 10)}" text-anchor="end">${esc(frame.fr ?? "")}</text>
    </g>
    <rect class="fd-panel-edge" x="0.5" y="0.5" width="${WIDTH - 1}" height="${f(height - 1)}" rx="15.5"/>
  </g>`;
};

/** Correct estimated text positions with real measurements (browser only). */
export const refine = (root: SVGElement) => {
  root.querySelectorAll<SVGGElement>("[data-after-title]").forEach((count) => {
    const title = count.parentElement?.querySelector<SVGTextElement>("[data-title]");
    if (!title) return;
    const x = Number(title.getAttribute("x")) + title.getComputedTextLength() + 5;
    count.setAttribute("transform", `translate(${f(x)} 0)`);
  });
  const query = root.querySelector<SVGTextElement>("[data-query]");
  const caret = root.querySelector<SVGRectElement>("[data-caret]");
  if (query && caret) {
    caret.setAttribute("x", f(Number(query.getAttribute("x")) + query.getComputedTextLength() + 1));
  }
  const sig = root.querySelector<SVGTextElement>("[data-sig]");
  if (sig) {
    const width = sig.getComputedTextLength();
    const right = sig.getAttribute("data-align-right");
    const x = right ? Number(right) - width : Number(sig.getAttribute("x"));
    sig.setAttribute("x", f(x));
    root.querySelectorAll<SVGRectElement>("[data-fit-sig]").forEach((rect) => {
      rect.setAttribute("x", f(x));
      rect.setAttribute("width", f(width));
    });
  }
};
