// Finbar's built-in themes, with the colors they have in the app.
export type Palette = {
  scheme: "light" | "dark";
  bg: string;
  hairline: string;
  sel: string;
  selText: string;
  accent: string;
  /** Left out, the system's own label colors. */
  text?: string;
  secondary?: string;
};

export const themes: { name: string; palette: Palette }[] = [
  {
    name: "System Light",
    palette: {
      scheme: "light", bg: "#f4f4f6", hairline: "#dededf",
      sel: "#0064e1", selText: "#fff", accent: "#007aff",
    },
  },
  {
    name: "System Dark",
    palette: {
      scheme: "dark", bg: "#232327", hairline: "#36363a",
      sel: "#0059d1", selText: "#fff", accent: "#007aff",
    },
  },
  {
    name: "Catppuccin",
    palette: {
      scheme: "dark", bg: "#1e1e2e", hairline: "#313244", text: "#cdd6f4", secondary: "#a6adc8",
      sel: "#45475a", selText: "#cdd6f4", accent: "#cba6f7",
    },
  },
  {
    name: "Dracula",
    palette: {
      scheme: "dark", bg: "#282a36", hairline: "#44475a", text: "#f8f8f2", secondary: "#6272a4",
      sel: "#44475a", selText: "#f8f8f2", accent: "#ff79c6",
    },
  },
  {
    name: "Gruvbox",
    palette: {
      scheme: "dark", bg: "#282828", hairline: "#3c3836", text: "#ebdbb2", secondary: "#a89984",
      sel: "#504945", selText: "#fbf1c7", accent: "#fabd2f",
    },
  },
  {
    name: "Solarized Dark",
    palette: {
      scheme: "dark", bg: "#002b36", hairline: "#073642", text: "#839496", secondary: "#586e75",
      sel: "#073642", selText: "#839496", accent: "#b58900",
    },
  },
  {
    name: "Monokai",
    palette: {
      scheme: "dark", bg: "#272822", hairline: "#3e3d32", text: "#f8f8f2", secondary: "#cfcfc2",
      sel: "#49483e", selText: "#f8f8f2", accent: "#a6e22e",
    },
  },
  {
    name: "Solarized Light",
    palette: {
      scheme: "light", bg: "#fdf6e3", hairline: "#eee8d5", text: "#657b83", secondary: "#93a1a1",
      sel: "#eee8d5", selText: "#657b83", accent: "#b58900",
    },
  },
];

export const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
