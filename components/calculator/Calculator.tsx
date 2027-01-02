"use client";

import { useEffect, useState } from "react";
import EmptyState from "@/components/ui/EmptyState";
import type { Player } from "@/types/player.types";
import { ALL_SKILLS } from "@/utils/calculator/playerState";
import CalculationResults from "./CalculationResults";
import { CalculatorProvider, useCalculator } from "./CalculatorContext";
import CurrentXPCard from "./CurrentXPCard";
import GatheringBuffs from "./GatheringBuffs";
import GeneralBuffs from "./GeneralBuffs";
import SkillBoosts from "./SkillBoosts";
import SkillItems from "./SkillItems";
import SkillPicker from "./SkillPicker";

interface CalculatorProps {
  playerData: Player;
}

export default function Calculator({ playerData }: CalculatorProps) {
  return (
    <CalculatorProvider>
      <CalculatorContent playerData={playerData} />
    </CalculatorProvider>
  );
}

function CalculatorContent({ playerData }: CalculatorProps) {
  const { state, loadPlayerData, setCurrentSkill } = useCalculator();

  // Choosing a skill opens the calculator, loading a player closes it again
  const [openedFor, setOpenedFor] = useState<Player | null>(null);
  const isOpen = openedFor === playerData;

  useEffect(() => {
    loadPlayerData(playerData);
  }, [playerData, loadPlayerData]);

  return (
    <>
      <SkillPicker
        label="Skill"
        skills={ALL_SKILLS}
        value={isOpen ? state.currentSkill : null}
        onChange={(skill) => {
          setCurrentSkill(skill);
          setOpenedFor(playerData);
        }}
        getImage={(skill) => `/skills/${skill}.png`}
      />

      {!isOpen && (
        <EmptyState picture="choice" title="Pick a skill.">
          You will see what each task gives, and how long the next level takes.
        </EmptyState>
      )}
      {isOpen && (
        <div className="ic-stack ic-enter">
          <CurrentXPCard />
          <div className="ic-split ic-split-boosts">
            <div className="ic-stack min-w-0">
              <SkillItems />
              <CalculationResults />
            </div>
            <div className="ic-stack min-w-0">
              <SkillBoosts />
              <GeneralBuffs />
              <GatheringBuffs />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
