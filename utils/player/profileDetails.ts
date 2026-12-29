const ROLE_LABELS: Record<string, string> = {
  qa: "QA",
  wikicontributor: "Wiki Contributor",
  contentcreator: "Content Creator",
};

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const formatRole = (role: string): string =>
  ROLE_LABELS[role.toLowerCase()] ?? capitalize(role);

/** Returns null when the player has no title equipped. */
export const formatTitle = (title?: string | null): string | null =>
  !title || title === "none" ? null : capitalize(title.replace(/_/g, " "));

/** The API can return blank entries, repeats and the current name. */
export const getPreviousNames = (
  names: (string | null)[] | null | undefined,
  currentName: string,
): string[] => {
  const cleaned = (names ?? []).map((name) => name?.trim() ?? "");
  return [...new Set(cleaned)].filter((name) => name && name !== currentName);
};

/** "8 Apr 2023", or null for a missing or placeholder date. */
export const formatProfileDate = (date?: string | null): string | null => {
  if (!date) return null;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime()) || parsed.getUTCFullYear() < 2000) {
    return null;
  }
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};
