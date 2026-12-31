/** 1234567 becomes "1,234,567"; parts of a whole are dropped. */
export const formatNumber = (value: number): string =>
  Math.floor(value).toLocaleString("en-US");

export const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** "arcane_root" and "ArcaneRoot" become "Arcane root". */
export const toSentence = (name: string): string =>
  capitalize(
    name
      .replace(/_/g, " ")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .toLowerCase()
  );

export const pluralize = (count: number, word: string): string =>
  count === 1 ? word : `${word}s`;
