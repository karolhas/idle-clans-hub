"use client";

import { useCalculator } from "./CalculatorContext";
import {
  CLAN_HOUSE_TIERS,
  HOLIDAY_EVENT_BOOSTS,
  PERSONAL_HOUSE_TIERS,
  SKILL_CAPES,
} from "@/utils/gamedata/calculator-constants";

const CLAN_UPGRADES = [
  { key: "offerTheyCanRefuse", label: "An Offer They Can't Refuse (+10% gold)" },
  {
    key: "gatherers",
    label: "Gatherers (+5% speed in woodcutting, fishing, mining, foraging)",
  },
  { key: "groupEffort", label: "Group Effort (+10% plundering success)" },
  { key: "potioneering", label: "Potioneering (potions last 25% longer)" },
] as const;

const FIELD_CLASS =
  "w-full px-4 py-2.5 bg-black/90 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all";

export default function GeneralBuffs() {
  const { state, setGeneralBuff } = useCalculator();
  const { generalBuffs } = state;

  return (
    <div className="bg-black/60 p-6 rounded-2xl border-2 border-white/10 relative backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group">
      <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors mb-6 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-teal-500"></span>
        General Buffs
      </h2>

      <div className="space-y-4">
        {/* Clan House */}
        <div>
          <label
            htmlFor="clanHouse"
            className="block text-sm font-medium text-gray-400 mb-2"
          >
            Clan House
          </label>
          <select
            id="clanHouse"
            value={generalBuffs.clanHouse}
            onChange={(e) => setGeneralBuff("clanHouse", e.target.value)}
            className={FIELD_CLASS}
          >
            {CLAN_HOUSE_TIERS.map((tier) => (
              <option key={tier.value} value={tier.value}>
                {tier.name} {tier.boost > 0 ? `(+${tier.boost}%)` : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Personal House */}
        <div>
          <label
            htmlFor="personalHouse"
            className="block text-sm font-medium text-gray-400 mb-2"
          >
            Personal House
          </label>
          <select
            id="personalHouse"
            value={generalBuffs.personalHouse}
            onChange={(e) => setGeneralBuff("personalHouse", e.target.value)}
            className={FIELD_CLASS}
          >
            {PERSONAL_HOUSE_TIERS.map((tier) => (
              <option key={tier.value} value={tier.value}>
                {tier.name} {tier.boost > 0 ? `(+${tier.boost}%)` : ""}
              </option>
            ))}
          </select>
        </div>

        {/* Completionist Cape */}
        <div>
          <label
            htmlFor="completionistCape"
            className="block text-sm font-medium text-gray-400 mb-2"
          >
            Completionist Cape (counts as the cape of every skill)
          </label>
          <select
            id="completionistCape"
            value={generalBuffs.completionistCape}
            onChange={(e) =>
              setGeneralBuff("completionistCape", e.target.value)
            }
            className={FIELD_CLASS}
          >
            {SKILL_CAPES.map((tier) => (
              <option key={tier.value} value={tier.value}>
                {tier.name} {tier.boost > 0 ? `(+${tier.boost}%)` : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Holiday Event */}
          <div>
            <label
              htmlFor="holidayEvent"
              className="block text-sm font-medium text-gray-400 mb-2"
            >
              Holiday Event XP
            </label>
            <select
              id="holidayEvent"
              value={generalBuffs.holidayEvent}
              onChange={(e) =>
                setGeneralBuff("holidayEvent", Number(e.target.value))
              }
              className={FIELD_CLASS}
            >
              {HOLIDAY_EVENT_BOOSTS.map((boost) => (
                <option key={boost} value={boost}>
                  {boost === 0 ? "None" : `+${boost}%`}
                </option>
              ))}
            </select>
          </div>

          {/* Bonus Experience */}
          <div>
            <label
              htmlFor="bonusExperience"
              className="block text-sm font-medium text-gray-400 mb-2"
            >
              Bonus Experience (%)
            </label>
            <input
              id="bonusExperience"
              type="number"
              min={0}
              max={999}
              value={generalBuffs.bonusExperience}
              onChange={(e) =>
                setGeneralBuff(
                  "bonusExperience",
                  Math.max(0, parseInt(e.target.value, 10) || 0)
                )
              }
              className={FIELD_CLASS}
            />
          </div>
        </div>

        {/* Clan upgrades */}
        {CLAN_UPGRADES.map(({ key, label }) => (
          <div
            key={key}
            className="flex items-center p-3 bg-black/60 rounded-lg border border-white/5"
          >
            <input
              id={key}
              type="checkbox"
              checked={generalBuffs[key]}
              onChange={(e) => setGeneralBuff(key, e.target.checked)}
              className="h-4 w-4 text-teal-500 border-white/10 rounded focus:ring-teal-500/50 bg-black/60"
            />
            <label htmlFor={key} className="ml-3 block text-sm text-gray-300">
              {label}
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
