// Finbar's built-in themes.
export type Palette = {
  bg: string;
  text: string;
  secondary: string;
  icon: string;
  hairline: string;
  sel: string;
  selText: string;
  accent: string;
  count: string;
  countBg: string;
  quick: string;
  quickBg: string;
  seg: string;
};

export const themes: { name: string; palette: Palette }[] = [
  {
    name: "System Light",
    palette: {
      bg: "#f4f4f6", text: "#1d1d1f", secondary: "#707074", icon: "#2e7cf6", hairline: "#dededf",
      sel: "#0058dd", selText: "#fff", accent: "#006fff", count: "#858589", countBg: "rgb(0 0 0 / 0.07)",
      quick: "#1478f0", quickBg: "rgb(0 110 250 / 0.14)", seg: "rgb(0 0 0 / 0.07)",
    },
  },
  {
    name: "System Dark",
    palette: {
      bg: "#232327", text: "#f2f2f4", secondary: "#9a9aa0", icon: "#3b8cff", hairline: "#36363a",
      sel: "#0059d1", selText: "#fff", accent: "#0171f1", count: "#9d9d9d", countBg: "rgb(255 255 255 / 0.1)",
      quick: "#4aa0ff", quickBg: "rgb(10 132 255 / 0.2)", seg: "rgb(255 255 255 / 0.1)",
    },
  },
  {
    name: "Catppuccin",
    palette: {
      bg: "#1e1e2e", text: "#cdd6f4", secondary: "#9a9aa1", icon: "#a6adc8", hairline: "#313244",
      sel: "#45475a", selText: "#cdd6f4", accent: "#a68ccc", count: "#a6adc8", countBg: "#2c2c3d",
      quick: "#cba6f7", quickBg: "#302c43", seg: "#2f2f3e",
    },
  },
  {
    name: "Dracula",
    palette: {
      bg: "#282a36", text: "#f8f8f2", secondary: "#9e9fa4", icon: "#6272a4", hairline: "#44475a",
      sel: "#44475a", selText: "#f8f8f2", accent: "#e06bb5", count: "#6272a4", countBg: "#2d3141",
      quick: "#ff79c6", quickBg: "#3e3344", seg: "#383a46",
    },
  },
  {
    name: "Gruvbox",
    palette: {
      bg: "#282828", text: "#ebdbb2", secondary: "#9e9e9e", icon: "#a89984", hairline: "#3c3836",
      sel: "#504945", selText: "#fbf1c7", accent: "#d79921", count: "#a89984", countBg: "#353332",
      quick: "#fabd2f", quickBg: "#3d372b", seg: "#383838",
    },
  },
  {
    name: "Solarized Dark",
    palette: {
      bg: "#002b36", text: "#839496", secondary: "#8fa0a5", icon: "#586e75", hairline: "#073642",
      sel: "#073642", selText: "#93a1a1", accent: "#b58900", count: "#586e75", countBg: "#0a323c",
      quick: "#b58900", quickBg: "#163534", seg: "#163b46",
    },
  },
  {
    name: "Monokai",
    palette: {
      bg: "#272822", text: "#f8f8f2", secondary: "#9e9e9c", icon: "#cfcfc2", hairline: "#3e3d32",
      sel: "#49483e", selText: "#f8f8f2", accent: "#8db837", count: "#cfcfc2", countBg: "#383932",
      quick: "#a6e22e", quickBg: "#343a26", seg: "#373833",
    },
  },
  {
    name: "Solarized Light",
    palette: {
      bg: "#fdf6e3", text: "#657b83", secondary: "#807c72", icon: "#93a1a1", hairline: "#eee8d5",
      sel: "#eee8d5", selText: "#586e75", accent: "#c4a34e", count: "#93a1a1", countBg: "#f3eedc",
      quick: "#b58900", quickBg: "#f7ecd0", seg: "#eae3d2",
    },
  },
];

export const slug = (name: string) => name.toLowerCase().replace(/\s+/g, "-");
