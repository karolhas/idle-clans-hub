export type SearchTab = "player" | "clan";

export const getSearchPath = (tab: SearchTab, name: string) =>
  `/${tab}/${encodeURIComponent(name)}`;
