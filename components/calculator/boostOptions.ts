import type { SelectOption } from "@/components/ui/Select";

interface BoostTier<T extends string | number> {
  name: string;
  value: T;
  boost: number;
}

/** "T3" with a boost of 15 becomes "T3 (+15%)". */
export const toBoostOptions = <T extends string | number>(
  tiers: readonly BoostTier<T>[]
): SelectOption<T>[] =>
  tiers.map(({ name, value, boost }) => ({
    value,
    label: boost > 0 ? `${name} (+${boost}%)` : name,
  }));
