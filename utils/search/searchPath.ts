export type SearchTab = "player" | "clan";

export const getSearchPath = (tab: SearchTab, name: string) =>
  `/${tab}/${encodeURIComponent(name)}`;

export const getLogsPath = (mode: SearchTab, name: string) =>
  `/logs?mode=${mode}&q=${encodeURIComponent(name)}`;
