// Sums of fractions can end just below a whole number
const ROUNDING_ERROR = 1e-6;

export const formatNumber = (value: number): string =>
  Math.floor(value + ROUNDING_ERROR).toLocaleString("en-US");

// Rare drops need decimals, everything else is a whole number
export const formatAmount = (value: number): string =>
  value > 0 && value < 10
    ? value.toLocaleString("en-US", { maximumFractionDigits: 2 })
    : formatNumber(value);

export const formatTime = (seconds: number): string => {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${secs}s`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
};

/** Same as formatNumber, but keeps the sign: "-1,234". */
export const formatGold = (value: number): string => {
  const rounded = Math.round(value);
  return `${rounded < 0 ? "-" : ""}${formatNumber(Math.abs(rounded))}`;
};

/** Reads "50000", "50 000", "50,000", "50k" or "1.5m"; anything else is 0. */
export const parseAmount = (text: string): number => {
  const match = text
    .toLowerCase()
    .replace(/[\s,]/g, "")
    .match(/^(\d+(?:\.\d+)?)([km]?)$/);
  if (!match) return 0;
  const scale = { k: 1_000, m: 1_000_000 }[match[2]] ?? 1;
  return Math.round(Number(match[1]) * scale);
};
