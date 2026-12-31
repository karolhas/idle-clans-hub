import type { CalculatorState, SkillItem, SkillType } from "@/types/calculator.types";
import { getPlunderSuccessChance } from "@/utils/calculator/plundering";

interface SkillColumn {
  header: string;
  value: (item: SkillItem) => string | number;
}

interface SkillTable {
  title: string;
  /** Header of the first column, which shows the item name. */
  nameHeader: string;
  /** Columns after the name and level. */
  columns: SkillColumn[];
  /** Show items under a heading for each category. */
  grouped?: boolean;
  /** Fills in values that depend on the player. */
  prepareItems?: (items: SkillItem[], state: CalculatorState) => SkillItem[];
}

const XP: SkillColumn = {
  header: "XP",
  value: (item) => item.exp.toLocaleString("en-US"),
};
const TIME: SkillColumn = {
  header: "Seconds",
  value: (item) => item.seconds || "-",
};
export const XP_PER_SECOND: SkillColumn = {
  header: "XP per s",
  value: (item) => (item.seconds ? item.expPerSecond.toFixed(2) : "-"),
};
const GOLD: SkillColumn = {
  header: "Gold",
  value: (item) => item.goldValue.toLocaleString("en-US"),
};
export const GOLD_PER_SECOND: SkillColumn = {
  header: "Gold per s",
  value: (item) => item.goldPerSecond.toFixed(2),
};

const TIMED = [XP, TIME, XP_PER_SECOND];
const STANDARD = [...TIMED, GOLD, GOLD_PER_SECOND];

const getIngredientTexts = (item: SkillItem): string[] =>
  Object.entries(item.ingredients ?? {}).map(
    ([name, amount]) => `${amount.toLocaleString("en-US")} ${name}`
  );

const getSmithingMaterials = (item: SkillItem): string => {
  const { oreBarsNeeded, coalNeeded, tinNeeded } = item;
  const parts = getIngredientTexts(item);

  if (tinNeeded) parts.unshift(`${tinNeeded} Tin`);
  if (coalNeeded) parts.unshift(`${coalNeeded} Coal`);
  if (oreBarsNeeded) {
    const material = item.category === "Bars" ? "Ore" : "Bar";
    parts.unshift(`${oreBarsNeeded} ${material}${oreBarsNeeded > 1 ? "s" : ""}`);
  }

  return parts.join(", ") || "-";
};

const getInvocationCost = (item: SkillItem): string => {
  const parts = getIngredientTexts(item);
  if (item.goldCost) parts.unshift(`${item.goldCost.toLocaleString("en-US")} Gold`);
  return parts.join(", ");
};

export const SKILL_TABLES: Record<SkillType, SkillTable> = {
  crafting: {
    title: "Items to craft",
    nameHeader: "Item",
    columns: STANDARD,
    grouped: true,
  },
  mining: {
    title: "Ores to mine",
    nameHeader: "Ore",
    columns: STANDARD,
  },
  smithing: {
    title: "Items to smith",
    nameHeader: "Item",
    columns: [{ header: "Materials", value: getSmithingMaterials }, ...STANDARD],
    grouped: true,
  },
  carpentry: {
    title: "Planks to make",
    nameHeader: "Plank",
    columns: [
      ...STANDARD,
      {
        header: "Gold cost",
        value: (item) => (item.goldCost ?? 0).toLocaleString("en-US"),
      },
    ],
  },
  farming: {
    title: "Crops to grow",
    nameHeader: "Crop",
    columns: STANDARD,
  },
  foraging: {
    title: "Items to forage",
    nameHeader: "Item",
    columns: STANDARD,
  },
  cooking: {
    title: "Food to cook",
    nameHeader: "Item",
    columns: STANDARD,
    grouped: true,
  },
  enchanting: {
    title: "Scrolls to enchant",
    nameHeader: "Scroll",
    // Scrolls keep the required Magic level in their category
    columns: [{ header: "Magic level", value: (item) => item.category ?? "-" }, XP],
  },
  woodcutting: {
    title: "Trees to cut",
    nameHeader: "Wood",
    columns: STANDARD,
  },
  agility: {
    title: "Agility tasks",
    nameHeader: "Task",
    columns: TIMED,
  },
  fishing: {
    title: "Fish to catch",
    nameHeader: "Fish",
    columns: [
      { ...XP, header: "Fishing XP" },
      ...STANDARD.slice(1),
      { header: "Cooking XP", value: (item) => item.cookingExp ?? "-" },
    ],
  },
  plundering: {
    title: "Places to plunder",
    nameHeader: "Location",
    columns: [
      ...TIMED,
      {
        header: "Success",
        value: (item) => `${(item.successChance ?? 0).toFixed(1)}%`,
      },
    ],
    prepareItems: (items, state) =>
      items.map((item) => {
        const successChance = getPlunderSuccessChance(
          item,
          state.playerSkillExperiences,
          state.generalBuffs.groupEffort
        );
        // Failed plunders give nothing
        return {
          ...item,
          successChance,
          expPerSecond: (item.expPerSecond * successChance) / 100,
        };
      }),
  },
  brewing: {
    title: "Potions to brew",
    nameHeader: "Potion",
    columns: STANDARD,
  },
  invocation: {
    title: "Invocation tasks",
    nameHeader: "Task",
    columns: [
      ...TIMED,
      {
        header: "Relic chance",
        value: (item) => (item.relicChance ? `${item.relicChance}%` : "-"),
      },
      { header: "Cost", value: getInvocationCost },
    ],
    grouped: true,
  },
};
