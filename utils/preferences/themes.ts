/** Themes are named after the game's gemstones; colours are in styles/tokens.css. */
export const THEMES = [
  { id: "great", name: "Great", image: "great_gemstone", barColor: "#0a1816" },
  {
    id: "refined",
    name: "Refined",
    image: "refined_gemstone",
    barColor: "#09171c",
  },
  {
    id: "otherworldly",
    name: "Otherworldly",
    image: "otherworldly_gemstone",
    barColor: "#0e1521",
  },
  {
    id: "outstanding",
    name: "Outstanding",
    image: "outstanding_gemstone",
    barColor: "#16121f",
  },
  {
    id: "godlike",
    name: "Godlike",
    image: "godlike_gemstone",
    barColor: "#1c1118",
  },
  {
    id: "superior",
    name: "Superior",
    image: "superior_gemstone",
    barColor: "#19140e",
  },
  { id: "elite", name: "Elite", image: "elite_gemstone", barColor: "#13160f" },
  {
    id: "platinum",
    name: "Platinum",
    image: "platinum_bar",
    barColor: "#f9fcfb",
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: ThemeId = "great";

export const isTheme = (id: string): id is ThemeId =>
  THEMES.some((theme) => theme.id === id);
