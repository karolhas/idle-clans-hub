"use client";

import { useMemo, useState } from "react";
import Field from "@/components/ui/Field";
import Panel from "@/components/ui/Panel";
import Select from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import type { SkillType } from "@/types/calculator.types";
import type { PetGoal, PetUpgrades, PriceSource } from "@/types/pet.types";
import type { Player } from "@/types/player.types";
import { formatNumber, parseAmount } from "@/utils/calculator/format";
import {
  createMarketPrice,
  getGamePrice,
  getPetPlan,
  getPetTaskRates,
  getPetTasks,
  getTasksToGoal,
  getUpgradesFromPlayer,
  type PetSetup,
} from "@/utils/calculator/petCalculator";
import { ALL_SKILLS } from "@/utils/calculator/playerState";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";
import { getAllItems } from "@/utils/gamedata/items";
import PetResults from "./PetResults";
import PetTasksTable, { type PetTaskRow } from "./PetTasksTable";
import PriceSelect from "./PriceSelect";
import SkillPicker from "./SkillPicker";

const PET_NAMES = new Map(
  getAllItems().map(({ key, name }) => [key, name] as const)
);
const getPetName = (skill: SkillType) => PET_NAMES.get(`pet_${skill}`) ?? skill;

const GOAL_TYPES: { value: PetGoal["type"]; label: string }[] = [
  { value: "level", label: "Reach a level" },
  { value: "xp", label: "Reach an XP amount" },
  { value: "tasks", label: "Do a number of tasks" },
];

const LEVELS = Array.from({ length: MAX_LEVEL }, (_, index) => ({
  value: index + 1,
  label: String(index + 1),
}));

const UPGRADES: {
  key: keyof PetUpgrades;
  label: string;
  effect: string;
  /** Skill whose pet it helps; all pets by default. */
  skill?: SkillType;
}[] = [
  { key: "collar", label: "Occult Pet Collar", effect: "+10% speed" },
  {
    key: "demonPet",
    label: "How to Train Your Demon Pet",
    effect: "+10% speed",
  },
  {
    key: "goodBoy",
    label: "Who's a Good Boy?",
    effect: "10% double loot from tasks without item costs",
  },
  {
    key: "fishie",
    label: "Here, Fishie, Fishie!",
    effect: "20% double raw fish",
    skill: "fishing",
  },
  {
    key: "minerals",
    label: "They're Not Rocks, They're Minerals!",
    effect: "20% double ores",
    skill: "mining",
  },
];

interface PetCalculatorProps {
  /** Without a player everything is entered by hand. */
  player?: Player;
  /** XP of the player's pets by skill. */
  petExperiences: Record<string, number>;
}

export default function PetCalculator({
  player,
  petExperiences,
}: PetCalculatorProps) {
  const [skill, setSkill] = useState<SkillType>("cooking");
  const [customXp, setCustomXp] = useState<Partial<Record<SkillType, string>>>({});
  const [goalType, setGoalType] = useState<PetGoal["type"]>("level");
  const [goalLevel, setGoalLevel] = useState(110);
  const [goalXp, setGoalXp] = useState("250m");
  const [goalTasks, setGoalTasks] = useState("50k");
  const [customUpgrades, setCustomUpgrades] = useState<Partial<PetUpgrades>>({});
  const [priceSource, setPriceSource] = useState<PriceSource>("game");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const usesMarket = priceSource === "market";
  const {
    data: prices,
    isFetching: loadingPrices,
    error: pricesError,
  } = useLatestPricesQuery(usesMarket);

  const xpText = customXp[skill];
  const currentXp =
    xpText === undefined ? petExperiences[skill] ?? 0 : parseAmount(xpText);
  const currentLevel = getLevel(currentXp);

  const setup: PetSetup = useMemo(
    () => ({
      upgrades: {
        collar: false,
        ...getUpgradesFromPlayer(player),
        ...customUpgrades,
      },
      petExperiences,
      getPrice: usesMarket && prices ? createMarketPrice(prices) : getGamePrice,
    }),
    [player, customUpgrades, petExperiences, usesMarket, prices]
  );

  const goal: PetGoal = useMemo(() => {
    if (goalType === "level") return { type: "level", level: goalLevel };
    if (goalType === "xp") return { type: "xp", xp: parseAmount(goalXp) };
    return { type: "tasks", count: parseAmount(goalTasks) };
  }, [goalType, goalLevel, goalXp, goalTasks]);

  const rows: PetTaskRow[] = useMemo(
    () =>
      getPetTasks(skill).map((task) => {
        const rates = getPetTaskRates(task, setup);
        return {
          task,
          rates,
          unlocked: currentLevel >= task.level,
          secondsToGoal:
            getTasksToGoal(task, goal, currentXp) * rates.secondsPerTask,
        };
      }),
    [skill, setup, currentLevel, currentXp, goal]
  );

  // The fastest XP until the player picks a task
  const unlocked = rows.filter((row) => row.unlocked);
  const selected =
    unlocked.find(({ task }) => task.key === selectedKey) ??
    unlocked.reduce((best, row) =>
      row.rates.xpPerHour > best.rates.xpPerHour ? row : best
    );

  return (
    <>
      <SkillPicker
        label="Pet"
        skills={ALL_SKILLS}
        value={skill}
        onChange={(chosen) => {
          setSkill(chosen);
          setSelectedKey(null);
        }}
        getImage={(option) => `/gameimages/pet_${option}.png`}
      />

      <Panel title={getPetName(skill)}>
        <div className="ic-form">
          <Field
            id="petXp"
            label="Pet XP now"
            value={xpText ?? formatNumber(currentXp)}
            onChange={(text) =>
              setCustomXp((all) => ({ ...all, [skill]: text }))
            }
            note={`Level ${currentLevel}`}
          />
          <Select
            id="petGoalType"
            label="Goal"
            value={goalType}
            onChange={setGoalType}
            options={GOAL_TYPES}
          />
          {goalType === "level" ? (
            <Select
              id="petGoal"
              label="Target level"
              value={goalLevel}
              onChange={setGoalLevel}
              options={LEVELS}
            />
          ) : (
            <Field
              id="petGoal"
              label={goalType === "xp" ? "Target XP" : "Number of tasks"}
              value={goalType === "xp" ? goalXp : goalTasks}
              onChange={goalType === "xp" ? setGoalXp : setGoalTasks}
              note="You can type 50k or 1.5m"
            />
          )}
          <PriceSelect
            id="petPrices"
            label="Item prices"
            value={priceSource}
            onChange={setPriceSource}
            isLoading={usesMarket && !prices && loadingPrices}
            isError={usesMarket && !prices && Boolean(pricesError)}
          />
        </div>

        <div className="ic-form ic-divided">
          {UPGRADES.filter((u) => !u.skill || u.skill === skill).map(
            ({ key, label, effect }) => (
              <Toggle
                key={key}
                label={label}
                note={effect}
                isOn={setup.upgrades[key]}
                onChange={(isOn) =>
                  setCustomUpgrades((all) => ({ ...all, [key]: isOn }))
                }
              />
            )
          )}
        </div>
      </Panel>

      <div className="ic-split">
        <PetTasksTable
          rows={rows}
          selectedKey={selected.task.key}
          onSelect={setSelectedKey}
          usesMarket={usesMarket}
        />
        <PetResults
          row={selected}
          plan={getPetPlan(selected.task, goal, currentXp, setup)}
          currentXp={currentXp}
        />
      </div>
    </>
  );
}
