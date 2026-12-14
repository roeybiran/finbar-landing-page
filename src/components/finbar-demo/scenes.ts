// Scene setups for the five feature demos, transcribed from the original
// screen recordings (positions in the recordings' 1080 × 1080 frame).
import type { NotesWindow, Scene, Timeline } from "./render";
import recents from "./data/recents.json";
import searchingList from "./data/searching-list.json";
import searchingOutline from "./data/searching-outline.json";
import browsing from "./data/browsing.json";
import menuBarScoping from "./data/menu-bar-scoping.json";

const quote = [
  "“Here's to the crazy ones. The misfits. The rebels. The troublemakers. The round pegs in the",
  "square holes. The ones who see things differently. They're not fond of rules. And they have no",
  "respect for the status quo. You can quote them, disagree with them, glorify or vilify them.",
  "About the only thing you can't do is ignore them. Because they change things. They push the",
  "human race forward. And while some may see them as the crazy ones, we see genius.",
  "Because the people who are crazy enough to think they can change the world, are the ones",
  "who do.”",
];

const quoteNarrow = [
  "“Here's to the crazy ones. The misfits. The rebels. The troublemakers.",
  "The round pegs in the square holes. The ones who see things",
  "differently. They're not fond of rules. And they have no respect for the",
  "status quo. You can quote them, disagree with them, glorify or vilify",
  "them. About the only thing you can't do is ignore them. Because they",
  "change things. They push the human race forward. And while some",
  "may see them as the crazy ones, we see genius. Because the people",
  "who are crazy enough to think they can change the world, are the ones",
  "who do.”",
];

const notes = (title: string, states: NotesWindow["states"]): NotesWindow => ({
  kind: "notes",
  x: 235,
  y: 231,
  scale: 1,
  width: 638,
  height: 479,
  title,
  lines: quote,
  states,
});

const panel = { x: 221, y: 267, scale: 1, maxHeight: 813 };
const wallpaper = { scale: 1, x: 0, y: 0 };

export const scenes: Record<string, Scene> = {
  recents: {
    id: "recents",
    label: "Finbar remembers recently used menu items: Compress 3 Items is offered again at the top.",
    panel: { x: 545, y: 268, scale: 1, maxHeight: 659 },
    wallpaper,
    poster: 1500,
    host: {
      kind: "finder",
      x: 52,
      y: 141,
      scale: 1,
      states: (() => {
        const txt = (n: number) => ({ name: `file${n}.txt`, date: "Today at 16:02", size: "Zero bytes", kind: "Plain Text" });
        const base = [txt(1), txt(2), txt(3)];
        const zip = { name: "Archive.zip", date: "Today at 16:11", size: "1 KB", kind: "ZIP archive", zip: true };
        const zip2 = { name: "Archive 2.zip", date: "Today at 16:11", size: "2 KB", kind: "ZIP archive", zip: true };
        const withZip = [zip, ...base];
        return [
          { t: 0, files: base, selected: [], status: "3 items, 76.78 GB available" },
          { t: 343, files: base, selected: ["file1.txt"], status: "1 of 3 selected, 76.78 GB available" },
          { t: 700, files: base, selected: ["file1.txt", "file2.txt"], status: "2 of 3 selected, 76.78 GB available" },
          { t: 2987, files: base, selected: [], status: "3 items, 76.78 GB available" },
          { t: 3843, files: base, selected: ["file1.txt"], status: "1 of 3 selected, 76.77 GB available" },
          { t: 4165, files: base, selected: ["file1.txt", "file2.txt"], status: "2 of 3 selected, 76.77 GB available" },
          { t: 6808, files: [{ ...zip, size: "Zero bytes", pending: true }, ...base], selected: ["file1.txt", "file2.txt"], status: "2 of 4 selected, 76.77 GB available" },
          { t: 7075, files: [{ ...zip, pending: true }, ...base], selected: ["Archive.zip"], status: "1 of 4 selected, 76.76 GB available" },
          { t: 7343, files: withZip, selected: ["Archive.zip"], status: "1 of 4 selected, 76.76 GB available" },
          { t: 9575, files: withZip, selected: ["file1.txt"], status: "1 of 4 selected, 76.76 GB available" },
          { t: 10058, files: withZip, selected: ["file1.txt", "file2.txt"], status: "2 of 4 selected, 76.76 GB available" },
          { t: 10218, files: withZip, selected: ["file1.txt", "file2.txt", "file3.txt"], status: "3 of 4 selected, 76.76 GB available" },
          { t: 13255, files: [zip2, ...withZip], selected: ["file1.txt", "file2.txt", "file3.txt"], status: "3 of 5 selected, 76.75 GB available" },
          { t: 13558, files: [zip2, ...withZip], selected: ["Archive 2.zip"], status: "1 of 5 selected, 76.75 GB available" },
        ];
      })(),
    },
    timeline: recents as Timeline,
  },

  "searching-list": {
    id: "searching-list",
    label: "Typing “bld” in Finbar finds Font › Bold, which makes the note’s signature bold.",
    panel,
    wallpaper,
    poster: 5100,
    host: notes("“Here's to the crazy on…", [
      { t: 0, date: "16 April 2026 at 18:47", selected: false },
      { t: 278, date: "16 April 2026 at 18:47", selected: true },
      { t: 5463, date: "17 April 2026 at 15:43", selected: true, style: "bold" },
    ]),
    timeline: searchingList as Timeline,
  },

  "searching-outline": {
    id: "searching-outline",
    label: "Searching “bold” in outline mode keeps the menu hierarchy: Format › Font › Bold.",
    panel,
    wallpaper,
    poster: 4300,
    host: notes("“Here's to the crazy o…", [
      { t: 0, date: "17 April 2026 at 15:43", selected: false },
      { t: 1110, date: "17 April 2026 at 15:43", selected: true },
      { t: 4758, date: "17 April 2026 at 15:44", selected: true, style: "bold" },
    ]),
    timeline: searchingOutline as Timeline,
  },

  browsing: {
    id: "browsing",
    label: "Browsing Notes’ menus with the keyboard in Finbar’s outline view, then applying Format › Font › Highlight.",
    panel: { x: 185, y: 176, scale: 1.111, maxHeight: 812 },
    wallpaper: { scale: 1.111, x: -60, y: -120 },
    poster: 9500,
    host: {
      kind: "notes",
      x: 266,
      y: 124,
      scale: 1.111,
      width: 500,
      height: 499,
      title: "“Here's to the cra…",
      lines: quoteNarrow,
      compactToolbar: true,
      states: [
        { t: 0, date: "16 April 2026 at 10:19", selected: false, style: "bold" },
        { t: 1167, date: "16 April 2026 at 10:19", selected: true, style: "bold" },
        { t: 11600, date: "16 April 2026 at 10:24", selected: true, inactive: true, style: "highlight" },
        { t: 13167, date: "16 April 2026 at 10:24", selected: false, style: "highlight" },
      ],
    },
    timeline: browsing as Timeline,
  },

  "menu-bar-scoping": {
    id: "menu-bar-scoping",
    label: "Scoping a Finbar search to Format, then to Text, and choosing Align Right.",
    panel,
    wallpaper,
    poster: 7600,
    host: notes("“Here's to the crazy o…", [
      { t: 0, date: "19 April 2026 at 15:53", selected: false },
      { t: 925, date: "19 April 2026 at 15:53", selected: true },
      { t: 9000, date: "19 April 2026 at 15:56", selected: true, align: "right" },
    ]),
    timeline: menuBarScoping as Timeline,
  },
};
