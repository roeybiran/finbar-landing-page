// The feature stills: Finbar's panel, on its own or over a Finder window.
// Positions are in a 1080 × 1080 desktop; each still crops the part that tells
// its story best.
import type { ContextMenu, FinderWindow, Frame, MenuBar, Row, Timeline } from "./render";
import panels from "./stills.json";

const files = ["file1.txt", "file2.txt", "file3.txt"].map((name) => ({
  name,
  date: "Today at 16:02",
  size: "Zero bytes",
  kind: "Plain Text",
}));

const finder = (selected: number): FinderWindow => ({
  kind: "finder",
  x: 235,
  y: 229,
  scale: 1,
  states: [
    {
      t: 0,
      files,
      selected: files.slice(0, selected).map((file) => file.name),
      status: `${selected} of ${files.length} selected, 76.78 GB available`,
    },
  ],
});

type PanelName = keyof typeof panels;
type Still = {
  label: string;
  host?: FinderWindow;
  panel?: { name: PanelName; x: number; y: number };
  menu?: ContextMenu;
  menuBar?: MenuBar;
  keycap?: { label: string; x: number; y: number };
  /** What to show. Every still is 4:3, so the height follows. */
  crop: { x: number; y: number; width: number };
  /** Where the fade begins, as a percentage of the height. */
  fade: number;
};

// Close-ups start just outside the panel's top left corner.
const panel = { x: 225, y: 267 };
const corner = { x: 207, y: 249 };

// The same framing twice: only the selection and the menu item's name differ.
const recents = { crop: { x: 205, y: 222, width: 460 }, fade: 80 };

// Large pictures show the panel's whole width. Phones get the close-up.
const recentsAfter = {
  ...recents,
  label:
    "Three files are selected, and Finbar’s Recents offers the same menu item under its new name, Compress 3 Items.",
  host: finder(3),
  panel: { name: "recents", x: 221, y: 376 },
} satisfies Still;
const searchingList = {
  label: "Typing “bld” in Finbar finds Font › Bold in a flat list of matches.",
  panel: { name: "searching-list", ...panel },
  crop: { ...corner, width: 340 },
  fade: 58,
} satisfies Still;

const contextMenu: ContextMenu = {
  x: 368,
  y: 348,
  width: 168,
  open: 3,
  pointer: { x: 64, y: 15 },
  items: [
    { title: "Recents", icon: "clock", submenu: true },
    "separator",
    { title: "Finder", submenu: true },
    { title: "File", submenu: true },
    { title: "Edit", submenu: true },
    { title: "View", submenu: true },
    { title: "Go", submenu: true },
    { title: "Window", submenu: true },
    { title: "Help", submenu: true },
    { title: "", submenu: true },
    "separator",
    { title: "Scripts", icon: "script", submenu: true },
  ],
  submenu: {
    width: 296,
    items: [
      { title: "New Finder Window", key: "⌘N" },
      { title: "New Folder", key: "⇧⌘N" },
      { title: "New Folder with Selection (3 Items)", key: "⌃⌘N" },
      { title: "New Smart Folder" },
      { title: "New Tab", key: "⌘T" },
      { title: "Open", key: "⌘O" },
      { title: "Open With", submenu: true },
      { title: "Close Window", key: "⌘W" },
      "separator",
      { title: "Get Info", key: "⌘I" },
      { title: "Rename…" },
      { title: "Compress 3 Items" },
      { title: "Duplicate", key: "⌘D" },
    ],
  },
};

// Finder's View menu, open at the item that Finbar reveals.
const revealed: MenuBar = {
  titles: ["Finder", "File", "Edit", "View", "Go", "Window", "Help"],
  open: "View",
  menu: {
    width: 200,
    open: 6,
    items: [
      { title: "as Icons", key: "⌘1" },
      { title: "as List", key: "⌘2" },
      { title: "as Columns", key: "⌘3" },
      { title: "as Gallery", key: "⌘4" },
      "separator",
      { title: "Use Groups", key: "⌃⌘0" },
      { title: "Sort By", submenu: true },
      { title: "Clean Up" },
      { title: "Clean Up By", submenu: true },
      "separator",
      { title: "Hide Sidebar", key: "⌃⌘S" },
      { title: "Show Preview", key: "⇧⌘P" },
      "separator",
      { title: "Hide Toolbar", key: "⌥⌘T" },
      { title: "Show All Tabs", key: "⇧⌘\\" },
      { title: "Show Tab Bar", key: "⇧⌘T" },
    ],
    submenu: {
      width: 210,
      open: 6,
      items: [
        { title: "None", key: "⌃⌥⌘0" },
        "separator",
        { title: "Name", key: "⌃⌥⌘1" },
        { title: "Kind", key: "⌃⌥⌘2" },
        { title: "Date Last Opened", key: "⌃⌥⌘3" },
        { title: "Date Added", key: "⌃⌥⌘4" },
        { title: "Date Modified", key: "⌃⌥⌘5" },
        { title: "Date Created" },
        { title: "Size", key: "⌃⌥⌘6" },
        { title: "Tags", key: "⌃⌥⌘7" },
      ],
    },
  },
};

export const stills = {
  reveal: {
    label: "Finder’s View menu is open in the Mac’s menu bar, down to Sort By › Date Modified, which is highlighted.",
    host: { ...finder(1), x: 60, y: 110 },
    menuBar: revealed,
    crop: { x: 0, y: 0, width: 630 },
    fade: 74,
  },
  "context-menu": {
    label: "Three files are selected in Finder, and its whole menu bar is open as a context menu at the pointer, showing the File menu.",
    host: finder(3),
    menu: contextMenu,
    crop: { x: 256, y: 270, width: 600 },
    fade: 78,
  },
  "recents-before": {
    ...recents,
    label: "Two files are selected in Finder, and Finbar’s Recents offers Compress 2 Items.",
    host: finder(2),
    panel: { name: "recents-before", x: 221, y: 376 },
  },
  recents: recentsAfter,
  "recents-wide": { ...recentsAfter, crop: { x: 181, y: 200, width: 720 }, fade: 70 },
  // Close up on the letters that match.
  "searching-list": searchingList,
  "searching-list-wide": { ...searchingList, crop: { x: 185, y: 235, width: 720 }, fade: 62 },
  // The whole path to the one match.
  "searching-outline": {
    label: "Searching “bold” in outline mode keeps the menu hierarchy: Format › Font › Bold.",
    panel: { name: "searching-outline", ...panel },
    crop: { ...corner, width: 340 },
    fade: 74,
  },
  // Only rows, no search field: one selected, with a tier above it and one below.
  browsing: {
    label: "Notes’ menus as an outline in Finbar: Text is expanded, and inside it Writing Direction, which is selected.",
    panel: { name: "browsing", ...panel },
    crop: { x: corner.x, y: panel.y + 63, width: 340 },
    fade: 74,
  },
  "quick-select": {
    label: "⌘ is held down, and Finbar numbers its first nine menu items over their icons, from 1 to 9.",
    panel: { name: "quick-select", ...panel },
    keycap: { label: "⌘", x: 610, y: 482 },
    crop: { ...corner, width: 560 },
    fade: 78,
  },
  // Close up on the scope in the search field.
  "menu-bar-scoping": {
    label: "Finbar searching only in Notes’ Text submenu, listing its menu items.",
    panel: { name: "menu-bar-scoping", ...panel },
    crop: { ...corner, width: 340 },
    fade: 55,
  },
  // Close up on the scripts, listed like any other menu item.
  scripts: {
    label: "Finbar listing three scripts as menu items for Safari.",
    panel: { name: "scripts", ...panel },
    crop: { ...corner, width: 340 },
    fade: 60,
  },
} satisfies Record<string, Still>;

export type StillName = keyof typeof stills;

export const getStill = (name: StillName): Still => stills[name];

/** A panel's contents, in the shape the renderer takes. */
export const getPanel = (name: PanelName, x: number, y: number) => {
  const { app, rows, frame } = panels[name] as { app: Timeline["app"]; rows: Row[]; frame: Partial<Frame> };
  return {
    scene: {
      panel: { x, y, scale: 1, maxHeight: 813 },
      timeline: { duration: 0, app, rows, frames: [] } satisfies Timeline,
    },
    frame: { ...frame, t: 0, r: rows.map((_, index) => index) } satisfies Frame,
  };
};
