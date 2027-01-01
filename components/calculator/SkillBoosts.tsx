"use client";

import type { ReactNode } from "react";
import IntentLink from "@/components/ui/IntentLink";
import Panel from "@/components/ui/Panel";
import Select, { type SelectOption } from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import type { ScrollTier, SkillBoosts, SkillType } from "@/types/calculator.types";
import {
  BOOST_OPTIONS,
  GATHERING_SKILLS,
  GUARDIANS_TOOLS,
  MAX_OUTFIT_PIECES,
  OUTFIT_PIECES,
  SKILLS_WITHOUT_CONSUMABLE,
  SKILLS_WITHOUT_SALES,
  T1_SCROLLS,
  T2_SCROLLS,
  T3_SCROLLS,
  TOOLS_BY_SKILL,
} from "@/utils/gamedata/calculator-constants";
import { useLoadoutsPath } from "@/hooks/useLoadoutsPath";
import { loadoutStore } from "@/lib/store/loadouts";
import { toBoostOptions } from "./boostOptions";
import { useCalculator } from "./CalculatorContext";

/** A skill holds this many scrolls, of any tier. */
const MAX_SCROLLS = 4;

type ScrollKey = "t1Scrolls" | "t2Scrolls" | "t3Scrolls";

const SCROLL_TIERS: { key: ScrollKey; label: string; tiers: ScrollTier[] }[] = [
  { key: "t1Scrolls", label: "T1 scrolls", tiers: T1_SCROLLS },
  { key: "t2Scrolls", label: "T2 scrolls", tiers: T2_SCROLLS },
  { key: "t3Scrolls", label: "T3 scrolls", tiers: T3_SCROLLS },
];

const NO_LOADOUT = "";

const SCROLL_NOTE = `Up to ${MAX_SCROLLS} scrolls together, of any tier`;

type SelectBoost = "skillCape" | "consumable";

const SELECT_BOOSTS: { key: SelectBoost; label: string }[] = [
  { key: "skillCape", label: "Cape" },
  { key: "consumable", label: "Consumable" },
];

// Double loot gloves exist for every skill here except Enchanting and Agility
const getGloveOptions = (
  skill: SkillType
): SelectOption<SkillBoosts["gloves"]>[] => [
  { value: "none", label: "None" },
  skill === "agility"
    ? {
        value: "treasureHunter",
        label: "Treasure Hunter Gloves (+50% chest chance)",
      }
    : { value: "skilling", label: "Skilling Gloves (5% double loot)" },
  { value: "agility", label: "Agility Gloves (boss keys instead of chests)" },
];

type ToggleBoost =
  | "xpBoost"
  | "negotiationPotion"
  | "trickeryPotion"
  | "knowledgePotion"
  | "guardiansTool"
  | "forgeryPotion";

interface ToggleOption {
  key: ToggleBoost;
  label: string;
  note: ReactNode;
}

const getToggles = (skill: SkillType): ToggleOption[] => {
  const guardiansTool = GUARDIANS_TOOLS[skill];
  const options: (ToggleOption | false | undefined)[] = [
    {
      key: "xpBoost",
      label: "Daily XP boost, +30%",
      note: "Counted for 8 of every 24 hours: four boosts of 2 hours, each with a 2 hour break. Instant tasks get it in full.",
    },
    !SKILLS_WITHOUT_SALES.includes(skill) && {
      key: "negotiationPotion",
      label: "Potion of Negotiation",
      note: "+5% gold",
    },
    GATHERING_SKILLS.includes(skill) && {
      key: "trickeryPotion",
      label: "Potion of Trickery",
      note: "25% chance for the sell price",
    },
    {
      key: "knowledgePotion",
      label: "Potion of Knowledge",
      note: "Scrolls work 50% better",
    },
    guardiansTool && {
      key: "guardiansTool",
      label: guardiansTool.name,
      note: guardiansTool.effect,
    },
    skill === "smithing" && {
      key: "forgeryPotion",
      label: "Potion of Forgery",
      note: "10% chance to save bars",
    },
  ];
  return options.filter((option) => Boolean(option)) as ToggleOption[];
};

/** Tools, scrolls and potions for the chosen skill. */
export default function SkillBoostsPanel() {
  const { state, username, setSkillBoost, skillLoadout, chooseSkillLoadout } =
    useCalculator();
  const loadoutsPath = useLoadoutsPath(username);
  const loadoutsLink = (
    <IntentLink
      href={loadoutsPath ?? "/calculator/combat"}
      className="ic-link"
    >
      {loadoutsPath ? "your profile" : "the combat calculator"}
    </IntentLink>
  );
  const { list: loadouts } = loadoutStore.use();
  const { currentSkill } = state;
  const boosts = state.skillBoosts[currentSkill];
  const hasTools = currentSkill !== "enchanting";
  const maxOutfitPieces = MAX_OUTFIT_PIECES[currentSkill];

  const scrollsUsed = SCROLL_TIERS.reduce(
    (sum, { key }) => sum + Number(boosts[key]),
    0
  );
  /** Scrolls of one tier can fill only what the other tiers leave. */
  const getScrollOptions = (key: ScrollKey, tiers: ScrollTier[]) => {
    const available = MAX_SCROLLS - scrollsUsed + Number(boosts[key]);
    return toBoostOptions(tiers).map((option) => ({
      ...option,
      isDisabled: Number(option.value) > available,
    }));
  };

  return (
    <Panel title="Skill boosts">
      <div className="mb-5">
        {loadouts.length > 0 ? (
          <Select
            id="skillLoadout"
            label="Gear from a loadout"
            value={skillLoadout ?? NO_LOADOUT}
            onChange={(name) => chooseSkillLoadout(name || undefined)}
            options={[
              { value: NO_LOADOUT, label: "None" },
              ...loadouts.map(({ name }) => ({ value: name, label: name })),
            ]}
            note={
              <>
                Fills in the gear and scrolls for this skill. Change loadouts in{" "}
                {loadoutsLink}.
              </>
            }
          />
        ) : (
          <p className="ic-small ic-muted">
            Save your skilling gear as a loadout in {loadoutsLink} to fill this
            in with one choice.
          </p>
        )}
      </div>
      <div className="ic-form">
        {hasTools && (
          <Select
            id="tool"
            label="Tool"
            value={boosts.tool}
            onChange={(tool) => setSkillBoost(currentSkill, "tool", tool)}
            options={toBoostOptions(TOOLS_BY_SKILL[currentSkill] ?? [])}
          />
        )}
        {hasTools && (
          <Select
            id="gloves"
            label="Gloves"
            value={boosts.gloves}
            onChange={(gloves) => setSkillBoost(currentSkill, "gloves", gloves)}
            options={getGloveOptions(currentSkill)}
          />
        )}
      </div>

      <div className="ic-form-short mt-4">
        {SCROLL_TIERS.map(({ key, label, tiers }) => (
          <Select
            key={key}
            id={key}
            label={label}
            value={boosts[key]}
            onChange={(count) => setSkillBoost(currentSkill, key, count)}
            options={getScrollOptions(key, tiers)}
          />
        ))}
      </div>
      <p className="ic-small ic-muted mt-1.5">{SCROLL_NOTE}</p>

      <div className="ic-form-short ic-form-mid mt-4">
        {maxOutfitPieces > 0 && (
          <Select
            id="outfitPieces"
            label="Outfit"
            value={boosts.outfitPieces}
            onChange={(pieces) =>
              setSkillBoost(currentSkill, "outfitPieces", pieces)
            }
            options={toBoostOptions(
              OUTFIT_PIECES.filter(({ value }) => value <= maxOutfitPieces).map(
                ({ value, boost }) => ({ value, boost, name: String(value) })
              )
            )}
          />
        )}
        {SELECT_BOOSTS.filter(
          ({ key }) =>
            key !== "consumable" ||
            !SKILLS_WITHOUT_CONSUMABLE.includes(currentSkill)
        ).map(({ key, label }) => (
          <Select
            key={key}
            id={key}
            label={label}
            value={boosts[key]}
            onChange={(value) => setSkillBoost(currentSkill, key, value)}
            options={toBoostOptions(
              BOOST_OPTIONS.find(({ name }) => name === key)?.options ?? []
            )}
          />
        ))}
      </div>

      <div className="ic-form ic-divided !gap-y-3">
        {getToggles(currentSkill).map(({ key, label, note }) => (
          <Toggle
            key={key}
            label={label}
            note={note}
            isOn={boosts[key]}
            onChange={(isOn) => setSkillBoost(currentSkill, key, isOn)}
          />
        ))}
      </div>
    </Panel>
  );
}
