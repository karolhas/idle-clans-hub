"use client";

import { useState, type FormEvent } from "react";
import Field from "@/components/ui/Field";
import Panel from "@/components/ui/Panel";
import Select from "@/components/ui/Select";
import { formatNumber, parseAmount } from "@/utils/calculator/format";
import { TRUE_MASTER_LEVEL } from "@/utils/calculator/targetLevel";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";
import { LEVEL_TO_XP } from "@/utils/gamedata/calculator-constants";
import { PICTURES } from "@/utils/pictures";
import { useCalculator } from "./CalculatorContext";
import { Figure, Figures } from "./Results";

/** Part of the player's XP that the clan gets too. */
const CLAN_XP_SHARE = 0.05;

const LEVELS = Array.from({ length: MAX_LEVEL }, (_, index) => ({
  value: index + 1,
  label: String(index + 1),
}));
const TARGETS = [
  ...LEVELS,
  { value: TRUE_MASTER_LEVEL, label: "True Master (500M XP)" },
];

/** Where the player is now, and where they want to be. */
export default function CurrentXPCard() {
  const { state, setTargetLevel, setCurrentExp } = useCalculator();
  const { currentExp, currentSkill, targetLevel, playerSkillExperiences } =
    state;
  const [customXp, setCustomXp] = useState<string | null>(null);

  const xpRequired = Math.max(0, (LEVEL_TO_XP[targetLevel] || 0) - currentExp);

  const submitCustomXp = (event: FormEvent) => {
    event.preventDefault();
    setCurrentExp(parseAmount(customXp ?? ""));
    setCustomXp(null);
  };

  return (
    <Panel title="Your goal" picture={PICTURES.skills}>
      <div className="ic-form">
        <Select
          id="currentLevel"
          label="Current level"
          value={getLevel(currentExp)}
          onChange={(level) => setCurrentExp(LEVEL_TO_XP[level] || 0)}
          options={LEVELS}
          note={`${formatNumber(currentExp)} XP`}
        />
        <Select
          id="targetLevel"
          label="Target level"
          value={targetLevel}
          onChange={setTargetLevel}
          options={TARGETS}
        />
        <Figures>
          <Figure
            label="XP you need"
            note={`${formatNumber(xpRequired * CLAN_XP_SHARE)} XP for the clan`}
          >
            {formatNumber(xpRequired)}
          </Figure>
        </Figures>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-2">
        {customXp === null ? (
          <button
            type="button"
            onClick={() => setCustomXp("")}
            className="ic-btn ic-btn-sm"
          >
            Type my XP
          </button>
        ) : (
          <form onSubmit={submitCustomXp} className="flex items-end gap-2">
            <Field
              id="customXp"
              label="Current XP, such as 1.5m"
              value={customXp}
              onChange={setCustomXp}
              autoFocus
            />
            <button type="submit" className="ic-btn">
              Use it
            </button>
          </form>
        )}
        <button
          type="button"
          onClick={() =>
            setCurrentExp(playerSkillExperiences[currentSkill] || 0)
          }
          className="ic-btn ic-btn-sm"
        >
          Use profile XP
        </button>
      </div>
    </Panel>
  );
}
