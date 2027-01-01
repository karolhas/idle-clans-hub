"use client";

import Field from "@/components/ui/Field";
import FoldPanel from "@/components/ui/FoldPanel";
import Select from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import {
  CLAN_HOUSE_TIERS,
  HOLIDAY_EVENT_BOOSTS,
  PERSONAL_HOUSE_TIERS,
  SKILL_CAPES,
} from "@/utils/gamedata/calculator-constants";
import type { GeneralBuffs as GeneralBuffsState } from "@/types/calculator.types";
import { capitalize } from "@/utils/format";
import { toBoostOptions } from "./boostOptions";
import { useCalculator } from "./CalculatorContext";

const MAX_BONUS_XP = 999;

const CLAN_UPGRADES = [
  {
    key: "offerTheyCanRefuse",
    label: "An Offer They Can't Refuse",
    note: "+10% gold",
  },
  {
    key: "gatherers",
    label: "Gatherers",
    note: "+5% speed in woodcutting, fishing, mining and foraging",
  },
  {
    key: "groupEffort",
    label: "Group Effort",
    note: "+10% plundering success",
  },
  {
    key: "potioneering",
    label: "Potioneering",
    note: "Potions last 25% longer",
  },
] as const;

const HOLIDAY_OPTIONS = HOLIDAY_EVENT_BOOSTS.map((boost) => ({
  value: boost,
  label: boost === 0 ? "None" : `+${boost}% XP`,
}));

/** "Clan house T6, personal house T5, 4 clan upgrades" */
const summarize = (buffs: GeneralBuffsState): string => {
  const upgrades = CLAN_UPGRADES.filter(({ key }) => buffs[key]).length;
  const bonusXp = buffs.holidayEvent + buffs.bonusExperience;
  const tiers = [
    ["clan house", buffs.clanHouse],
    ["personal house", buffs.personalHouse],
    ["completionist cape", buffs.completionistCape],
  ];
  const parts = [
    ...tiers
      .filter(([, tier]) => tier !== "none")
      .map(([name, tier]) => `${name} ${tier.toUpperCase()}`),
    bonusXp > 0 && `+${bonusXp}% event XP`,
    upgrades > 0 && `${upgrades} clan upgrade${upgrades > 1 ? "s" : ""}`,
  ].filter(Boolean);
  return capitalize(parts.join(", ")) || "None on";
};

/** Boosts that count in every skill. */
export default function GeneralBuffs() {
  const { state, setGeneralBuff } = useCalculator();
  const { generalBuffs } = state;

  return (
    <FoldPanel title="General boosts" summary={summarize(generalBuffs)}>
      <div className="ic-form">
        <Select
          id="clanHouse"
          label="Clan house"
          value={generalBuffs.clanHouse}
          onChange={(tier) => setGeneralBuff("clanHouse", tier)}
          options={toBoostOptions(CLAN_HOUSE_TIERS)}
        />
        <Select
          id="personalHouse"
          label="Personal house"
          value={generalBuffs.personalHouse}
          onChange={(tier) => setGeneralBuff("personalHouse", tier)}
          options={toBoostOptions(PERSONAL_HOUSE_TIERS)}
        />
        <Select
          id="completionistCape"
          label="Completionist cape"
          note="Counts as the cape of every skill"
          value={generalBuffs.completionistCape}
          onChange={(tier) => setGeneralBuff("completionistCape", tier)}
          options={toBoostOptions(SKILL_CAPES)}
        />
        <Select
          id="holidayEvent"
          label="Holiday event"
          value={generalBuffs.holidayEvent}
          onChange={(boost) => setGeneralBuff("holidayEvent", boost)}
          options={HOLIDAY_OPTIONS}
        />
        <Field
          id="bonusExperience"
          label="Bonus XP in %"
          type="number"
          min={0}
          max={MAX_BONUS_XP}
          value={generalBuffs.bonusExperience}
          onChange={(text) =>
            setGeneralBuff("bonusExperience", Math.max(0, parseInt(text, 10) || 0))
          }
        />
      </div>

      <h3 className="ic-label mt-5">Clan upgrades</h3>
      <div className="ic-stack !gap-3">
        {CLAN_UPGRADES.map(({ key, label, note }) => (
          <Toggle
            key={key}
            label={label}
            note={note}
            isOn={generalBuffs[key]}
            onChange={(isOn) => setGeneralBuff(key, isOn)}
          />
        ))}
      </div>
    </FoldPanel>
  );
}
