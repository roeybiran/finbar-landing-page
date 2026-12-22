// The live Finbar panel in the hero: fuzzy search, scoping, outline
// browsing and recents over Notes' menu bar. Pure state in, rows out, so it
// renders the same at build time and in the browser.
import { menuBar, scripts, type MenuNode } from "./notes-menus";
import { FOOTER, HEADER, layoutRows, type Frame, type Row, type Scene } from "./render";

export type Entry = {
  node: MenuNode;
  path: MenuNode[]; // ancestors, top-level menu first
  script?: boolean;
};

export type LiveState = {
  query: string;
  scope: Entry[]; // stack of scoped containers
  outline: boolean;
  expanded: Set<MenuNode>;
  recents: Entry[];
  selected: number; // index into the visible rows
  scroll: number; // px
  numbers: boolean; // ⌘ is held
};

export type VisibleRow = { row: Row; entry?: Entry };

const all: Entry[] = [];
const walk = (nodes: MenuNode[], path: MenuNode[]) => {
  for (const node of nodes) {
    all.push({ node, path });
    if (node.children) walk(node.children, [...path, node]);
  }
};
walk(menuBar, []);
for (const node of scripts) all.push({ node, path: [], script: true });

export const findEntry = (title: string, parent?: string) =>
  all.find((e) => e.node.title === title && (!parent || e.path.at(-1)?.title === parent))!;

export const initialState = (): LiveState => ({
  query: "",
  scope: [],
  outline: false,
  expanded: new Set(),
  recents: [findEntry("Checklist"), findEntry("Show Fonts"), findEntry("Title")],
  selected: 0,
  scroll: 0,
  numbers: false,
});

/* ------------------------------------------------------------------ */
/* Fuzzy matching                                                       */
/* ------------------------------------------------------------------ */

const isWordStart = (text: string, i: number) => i === 0 || /[\s›&\-–.]/.test(text[i - 1]!);
const isHump = (text: string, i: number) => /[A-Z]/.test(text[i]!) && /[a-z]/.test(text[i - 1] ?? "");
const isBoundary = (text: string, i: number) => isWordStart(text, i) || isHump(text, i);

/** Subsequence match favouring word starts and runs. Returns null if no match. */
export const fuzzy = (query: string, text: string): { score: number; indices: number[] } | null => {
  const q = query.toLowerCase().replace(/\s+/g, "");
  if (!q) return { score: 0, indices: [] };
  const t = text.toLowerCase();
  let best: { score: number; indices: number[] } | null = null;
  // Try each possible start of the first character, keep the best greedy run.
  for (let start = t.indexOf(q[0]!); start !== -1; start = t.indexOf(q[0]!, start + 1)) {
    const indices = [start];
    let ti = start + 1;
    for (let qi = 1; qi < q.length; qi++) {
      // Prefer the next word start that matches, else the next occurrence.
      let next = -1;
      for (let j = ti; j < t.length; j++) {
        if (t[j] === q[qi] && (j === ti || isBoundary(text, j))) {
          next = j;
          break;
        }
      }
      if (next === -1) next = t.indexOf(q[qi]!, ti);
      if (next === -1) {
        indices.length = 0;
        break;
      }
      indices.push(next);
      ti = next + 1;
    }
    if (!indices.length) continue;
    let score = 0;
    indices.forEach((i, k) => {
      score += 1;
      if (isWordStart(text, i)) score += 6;
      else if (isHump(text, i)) score += 2;
      if (k > 0 && indices[k - 1] === i - 1) score += 4;
    });
    const spread = indices.at(-1)! - indices[0]! + 1 - q.length;
    score -= indices[0]! * 0.15 + spread * 0.35 + text.length * 0.03;
    if (t.startsWith(q)) score += 8;
    if (t === q) score += 12;
    if (!best || score > best.score) best = { score, indices };
  }
  return best;
};

/* ------------------------------------------------------------------ */
/* Rows                                                                 */
/* ------------------------------------------------------------------ */

const toRow = (entry: Entry, title: string, subtitle: string, indices: number[] = []): Row => {
  const { node } = entry;
  const row: Row = { t: title, i: entry.script ? 2 : !node.children ? 1 : entry.path.length ? 3 : 0 };
  if (subtitle) row.s = subtitle;
  if (indices.length) row.m = indices;
  if (node.children) row.c = node.children.length;
  if (node.key) row.e = node.key;
  if (node.checked) row.k = 1;
  if (node.disabled) row.x = 1;
  return row;
};

const scopeNode = (state: LiveState) => state.scope.at(-1)?.node;
const inScope = (entry: Entry, scope?: MenuNode) => !scope || entry.path.includes(scope);

/** Title and subtitle the way Finbar's list shows them. */
const label = (entry: Entry, scope?: MenuNode) => {
  if (entry.script) return { title: entry.node.title, subtitle: "Scripts" };
  const cut = scope ? entry.path.indexOf(scope) + 1 : Math.min(1, entry.path.length);
  const head = entry.path.slice(0, cut).map((n) => n.title);
  const rest = [...entry.path.slice(cut).map((n) => n.title), entry.node.title];
  return { title: rest.join(" › "), subtitle: head.join(" › ") };
};

const isRecent = (state: LiveState, entry: Entry) => state.recents.includes(entry);

const sections = (state: LiveState, menus: VisibleRow[]): VisibleRow[] => {
  const list = (entries: Entry[]) =>
    entries.map((entry) => {
      const { title, subtitle } = label(entry);
      return { row: toRow(entry, title, subtitle), entry };
    });
  return [
    ...(state.recents.length ? [{ row: { h: "Recents" } }, ...list(state.recents)] : []),
    { row: { h: "Menu Items" } },
    ...menus,
    { row: { h: "Scripts" } },
    ...list(all.filter((entry) => entry.script)),
  ];
};

const listRows = (state: LiveState): VisibleRow[] => {
  const scope = scopeNode(state);
  const q = state.query.trim();
  if (!q) {
    if (scope) {
      return scope.children!.map((node) => {
        const entry = all.find((e) => e.node === node)!;
        const { title, subtitle } = label(entry, scope);
        return { row: toRow(entry, title, subtitle), entry };
      });
    }
    return sections(
      state,
      menuBar.map((node) => {
        const entry = all.find((e) => e.node === node)!;
        return { row: toRow(entry, node.title, ""), entry };
      }),
    );
  }
  const found: VisibleRow[] = all
    .filter((entry) => inScope(entry, scope) && (!entry.script || !scope))
    .map((entry) => {
      const { title, subtitle } = label(entry, scope);
      // Match the item's own title first; fall back to its whole path.
      const leafStart = title.length - entry.node.title.length;
      const leaf = fuzzy(q, entry.node.title);
      const whole = leaf ? null : fuzzy(q, title);
      const match = leaf
        ? { score: leaf.score + 3 - entry.path.length * 0.5, indices: leaf.indices.map((i) => i + leafStart) }
        : whole && { score: whole.score - 4, indices: whole.indices };
      return match && { entry, title, subtitle, match };
    })
    .filter((r) => r !== null)
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 40)
    .map(({ entry, title, subtitle, match }) => ({
      row: { ...toRow(entry, title, subtitle, match.indices), ...(isRecent(state, entry) && { r: 1 as const }) },
      entry,
    }));
  return [{ row: { h: "Search" } }, ...found];
};

const outlineRows = (state: LiveState): VisibleRow[] => {
  const scope = scopeNode(state);
  const roots = scope ? scope.children! : menuBar;
  const base = scope ? state.scope.at(-1)!.path.length + 1 : 0;
  const q = state.query.trim();
  const rows: VisibleRow[] = [];
  const matches = new Map<MenuNode, number[]>();
  const keep = new Set<MenuNode>();
  if (q) {
    for (const entry of all) {
      if (entry.script || !inScope(entry, scope)) continue;
      const m = fuzzy(q, entry.node.title);
      if (m && m.score > q.length * 2) {
        matches.set(entry.node, m.indices);
        keep.add(entry.node);
        entry.path.forEach((n) => keep.add(n));
      }
    }
  }
  const visit = (nodes: MenuNode[]) => {
    for (const node of nodes) {
      if (q && !keep.has(node)) continue;
      const entry = all.find((e) => e.node === node)!;
      const open = node.children && (q ? true : state.expanded.has(node));
      const row = toRow(entry, node.title, "", matches.get(node));
      row.d = entry.path.length - base;
      if (node.children) row.o = open ? "e" : "c";
      rows.push({ row, entry });
      if (open) visit(node.children!);
    }
  };
  visit(roots);
  if (q) return [{ row: { h: "Filtering" } }, ...rows];
  return scope ? rows : sections(state, rows);
};

export const visibleRows = (state: LiveState) =>
  state.outline ? outlineRows(state) : listRows(state);

export const isSelectable = (r: VisibleRow | undefined) => Boolean(r?.entry);

/** Move the selection to the nearest selectable row from `from` in `step` direction. */
export const nearestSelectable = (rows: VisibleRow[], from: number, step: 1 | -1) => {
  for (let i = from; i >= 0 && i < rows.length; i += step) if (isSelectable(rows[i])) return i;
  return -1;
};

/* ------------------------------------------------------------------ */
/* Frame                                                                */
/* ------------------------------------------------------------------ */

export const MAX_HEIGHT = 452;

export const buildFrame = (state: LiveState, rows: VisibleRow[]) => {
  const outline = state.outline;
  const shown = rows.map(({ row }) => row);
  const { placed, height, rowH } = layoutRows(shown, outline, MAX_HEIGHT);

  // Keep the selection in view.
  const sel = placed[state.selected];
  if (sel && !sel.row.h) {
    const listTop = HEADER + 6;
    const listBottom = height - FOOTER - 6;
    // Show the section header above the first row too.
    const top = state.selected <= 1 ? HEADER : sel.y;
    if (top - state.scroll < listTop) state.scroll = Math.max(0, top - listTop);
    const bottom = sel.y + rowH();
    if (bottom - state.scroll > listBottom) state.scroll = bottom - listBottom;
  }

  const entry = rows[state.selected]?.entry;
  const frame: Frame = {
    t: 0,
    r: shown.map((_, i) => i),
    q: state.query,
    sc: state.scroll / 24,
    fl: entry ? [...entry.path.map((p) => p.title), entry.node.title].join(" › ") : "",
    fr: `${rows.length} ${rows.length === 1 ? "Item" : "Items"}`,
  };
  if (outline) frame.o = 1;
  if (state.numbers) frame.n = 1;
  if (state.query) frame.x = 1;
  if (entry) frame.sel = state.selected;
  if (state.scope.length) frame.s = state.scope.at(-1)!.node.title;

  const scene: Scene = {
    panel: { x: 0, y: 0, scale: 1, maxHeight: MAX_HEIGHT },
    timeline: { duration: 0, app: "notes", rows: shown, frames: [] },
  };
  return { scene, frame, height };
};
