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
  value: (item) => item.exp.toLocaleString(),
};
const TIME: SkillColumn = {
  header: "Time (s)",
  value: (item) => item.seconds || "-",
};
export const XP_PER_SECOND: SkillColumn = {
  header: "XP/s",
  value: (item) => (item.seconds ? item.expPerSecond.toFixed(2) : "-"),
};
const GOLD: SkillColumn = {
  header: "Gold Value",
  value: (item) => item.goldValue.toLocaleString(),
};
export const GOLD_PER_SECOND: SkillColumn = {
  header: "Gold/s",
  value: (item) => item.goldPerSecond.toFixed(2),
};

const TIMED = [XP, TIME, XP_PER_SECOND];
const STANDARD = [...TIMED, GOLD, GOLD_PER_SECOND];

const getIngredientTexts = (item: SkillItem): string[] =>
  Object.entries(item.ingredients ?? {}).map(
    ([name, amount]) => `${amount.toLocaleString()} ${name}`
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
  if (item.goldCost) parts.unshift(`${item.goldCost.toLocaleString()} Gold`);
  return parts.join(", ");
};

export const SKILL_TABLES: Record<SkillType, SkillTable> = {
  crafting: {
    title: "Select Craft Items",
    nameHeader: "Item",
    columns: STANDARD,
    grouped: true,
  },
  mining: {
    title: "Select Mining Resources",
    nameHeader: "Ore",
    columns: STANDARD,
  },
  smithing: {
    title: "Select Smithing Items",
    nameHeader: "Item",
    columns: [{ header: "Materials", value: getSmithingMaterials }, ...STANDARD],
    grouped: true,
  },
  carpentry: {
    title: "Select Carpentry Planks",
    nameHeader: "Plank",
    columns: [
      ...STANDARD,
      {
        header: "Gold Cost",
        value: (item) => (item.goldCost ?? 0).toLocaleString(),
      },
    ],
  },
  farming: {
    title: "Select Farming Crops",
    nameHeader: "Crop",
    columns: STANDARD,
  },
  foraging: {
    title: "Select Foraging Items",
    nameHeader: "Item",
    columns: STANDARD,
  },
  cooking: {
    title: "Select Item to Cook",
    nameHeader: "Item",
    columns: STANDARD,
    grouped: true,
  },
  enchanting: {
    title: "Select Scrolls to Enchant",
    nameHeader: "Scroll",
    // Scrolls keep the required Magic level in their category
    columns: [{ header: "Magic Req", value: (item) => item.category ?? "-" }, XP],
  },
  woodcutting: {
    title: "Select Wood to Cut",
    nameHeader: "Wood",
    columns: STANDARD,
  },
  agility: {
    title: "Select Agility Tasks",
    nameHeader: "Task",
    columns: TIMED,
  },
  fishing: {
    title: "Select Fish to Catch",
    nameHeader: "Fish",
    columns: [
      { ...XP, header: "Fishing XP" },
      ...STANDARD.slice(1),
      { header: "Cooking XP", value: (item) => item.cookingExp ?? "-" },
    ],
  },
  plundering: {
    title: "Select Plundering Locations",
    nameHeader: "Location",
    columns: [
      ...TIMED,
      {
        header: "Success Rate",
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
    title: "Select Potions to Brew",
    nameHeader: "Potion",
    columns: STANDARD,
  },
  invocation: {
    title: "Select Invocation Tasks",
    nameHeader: "Task",
    columns: [
      ...TIMED,
      {
        header: "Relic Chance",
        value: (item) => (item.relicChance ? `${item.relicChance}%` : "-"),
      },
      { header: "Cost", value: getInvocationCost },
    ],
    grouped: true,
  },
};
