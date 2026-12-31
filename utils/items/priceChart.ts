import type { PricePeriod, PricePoint } from "@/types/itemMarket.types";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/** Time covered by one point of the price history. */
export const BUCKET_MS: Record<PricePeriod, number> = {
  "1d": HOUR,
  "7d": 6 * HOUR,
  "30d": DAY,
  "1y": 7 * DAY,
};

/** Rounded values that cover the range, about `count` of them. */
export function getTicks(min: number, max: number, count = 4): number[] {
  if (max <= min) {
    // A flat line sits between two ticks
    const padding = Math.max(1, Math.round(Math.abs(min) * 0.1));
    return [Math.max(0, min - padding), min + padding];
  }
  const roughStep = (max - min) / count;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const factor = [1, 2, 5, 10].find((f) => f * magnitude >= roughStep) ?? 10;
  // Prices are whole numbers
  const step = Math.max(1, factor * magnitude);
  const first = Math.floor(min / step);
  const last = Math.ceil(max / step);
  return Array.from({ length: last - first + 1 }, (_, i) => (first + i) * step);
}

export const findNearestPoint = (points: PricePoint[], time: number): number =>
  points.reduce(
    (best, point, index) =>
      Math.abs(point.time - time) < Math.abs(points[best].time - time)
        ? index
        : best,
    0
  );

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
const TIME: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" };

/** Short periods use the player's time zone; whole days are days in UTC. */
export function formatPointTime(time: number, period: PricePeriod): string {
  const date = new Date(time);
  if (period === "1d" || period === "7d") {
    return date.toLocaleString("en-GB", { ...DATE, ...TIME });
  }
  const options: Intl.DateTimeFormatOptions = { ...DATE, timeZone: "UTC" };
  if (period === "30d") return date.toLocaleDateString("en-GB", options);
  return `Week of ${date.toLocaleDateString("en-GB", { ...options, year: "numeric" })}`;
}

export function formatAxisTime(time: number, period: PricePeriod): string {
  const date = new Date(time);
  if (period === "1d") return date.toLocaleTimeString("en-GB", TIME);
  if (period === "7d") return date.toLocaleDateString("en-GB", DATE);
  return date.toLocaleDateString("en-GB", {
    ...(period === "1y" ? { month: "short", year: "2-digit" } : DATE),
    timeZone: "UTC",
  });
}

export const formatGoldPrice = (value: number): string =>
  Math.round(value).toLocaleString("en-US");

/** "12.5K" from 10,000 up. */
export const formatCompact = (value: number): string =>
  value < 10_000
    ? value.toLocaleString("en-US", { maximumFractionDigits: 1 })
    : value.toLocaleString("en-US", {
        notation: "compact",
        maximumFractionDigits: 2,
      });
