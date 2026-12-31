"use client";

import Field from "@/components/ui/Field";
import Panel from "@/components/ui/Panel";
import Select from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import {
  CLAN_HOUSE_TIERS,
  HOLIDAY_EVENT_BOOSTS,
  PERSONAL_HOUSE_TIERS,
  SKILL_CAPES,
} from "@/utils/gamedata/calculator-constants";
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

/** Boosts that count in every skill. */
export default function GeneralBuffs() {
  const { state, setGeneralBuff } = useCalculator();
  const { generalBuffs } = state;

  return (
    <Panel title="General boosts">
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
    </Panel>
  );
}
