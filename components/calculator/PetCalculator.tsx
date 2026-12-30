"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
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

const CARD =
  "bg-black/60 p-4 sm:p-6 rounded-2xl border-2 border-white/10 backdrop-blur-md shadow-xl";
const INPUT =
  "w-full px-3 py-2.5 bg-black/90 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all";
const LABEL = "block text-sm font-medium text-gray-400 mb-2";

const PET_NAMES = new Map(
  getAllItems().map(({ key, name }) => [key, name] as const)
);
const getPetName = (skill: SkillType) => PET_NAMES.get(`pet_${skill}`) ?? skill;

const GOAL_TYPES: { value: PetGoal["type"]; label: string }[] = [
  { value: "level", label: "Reach a level" },
  { value: "xp", label: "Reach an XP amount" },
  { value: "tasks", label: "Do a number of tasks" },
];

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
    <div className="space-y-6">
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-7 gap-3">
        {ALL_SKILLS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === skill}
            onClick={() => {
              setSkill(option);
              setSelectedKey(null);
            }}
            className={`flex flex-col items-center p-2 sm:p-3 rounded-xl transition-all duration-300 border ${
              option === skill
                ? "bg-emerald-900/40 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)] text-emerald-300"
                : "bg-black/30 border-white/10 text-gray-400 hover:bg-white/10 hover:border-white/20 hover:text-white"
            }`}
          >
            <span className="relative w-10 h-10 mb-2">
              <Image
                src={`/gameimages/pet_${option}.png`}
                alt=""
                fill
                sizes="40px"
                className="object-contain drop-shadow-md"
              />
            </span>
            <span className="text-[11px] sm:text-xs font-medium capitalize">
              {option}
            </span>
          </button>
        ))}
      </div>

      <div className={CARD}>
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 mb-6">
          {getPetName(skill)}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label htmlFor="petXp" className={LABEL}>
              Current Pet XP
            </label>
            <input
              id="petXp"
              type="text"
              value={xpText ?? formatNumber(currentXp)}
              onChange={(e) =>
                setCustomXp((all) => ({ ...all, [skill]: e.target.value }))
              }
              className={INPUT}
            />
            <p className="mt-2 text-sm text-gray-500">Level {currentLevel}</p>
          </div>

          <div>
            <label htmlFor="petGoalType" className={LABEL}>
              Goal
            </label>
            <select
              id="petGoalType"
              value={goalType}
              onChange={(e) => setGoalType(e.target.value as PetGoal["type"])}
              className={INPUT}
            >
              {GOAL_TYPES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            {goalType === "level" && (
              <>
                <label htmlFor="petGoal" className={LABEL}>
                  Target Level
                </label>
                <select
                  id="petGoal"
                  value={goalLevel}
                  onChange={(e) => setGoalLevel(Number(e.target.value))}
                  className={INPUT}
                >
                  {Array.from({ length: MAX_LEVEL }, (_, i) => i + 1).map(
                    (level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    )
                  )}
                </select>
              </>
            )}
            {goalType !== "level" && (
              <>
                <label htmlFor="petGoal" className={LABEL}>
                  {goalType === "xp" ? "Target XP" : "Number of Tasks"}
                </label>
                <input
                  id="petGoal"
                  type="text"
                  value={goalType === "xp" ? goalXp : goalTasks}
                  onChange={(e) =>
                    goalType === "xp"
                      ? setGoalXp(e.target.value)
                      : setGoalTasks(e.target.value)
                  }
                  className={INPUT}
                />
                <p className="mt-2 text-sm text-gray-500">
                  You can type 50k or 1.5m
                </p>
              </>
            )}
          </div>

          <div>
            <label htmlFor="petPrices" className={LABEL}>
              Item Prices
            </label>
            <select
              id="petPrices"
              value={priceSource}
              onChange={(e) => setPriceSource(e.target.value as PriceSource)}
              className={INPUT}
            >
              <option value="game">Game shop</option>
              <option value="market">Player market (24h average)</option>
            </select>
            {usesMarket && !prices && (loadingPrices || pricesError) && (
              <p
                className={`mt-2 text-sm ${
                  pricesError ? "text-red-400" : "text-gray-500"
                }`}
              >
                {pricesError
                  ? "Market prices failed to load, using game prices."
                  : "Loading prices..."}
              </p>
            )}
          </div>
        </div>

        <fieldset className="mt-6 pt-6 border-t border-white/5">
          <legend className="sr-only">Pet upgrades</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {UPGRADES.filter((u) => !u.skill || u.skill === skill).map(
              ({ key, label, effect }) => (
                <label
                  key={key}
                  className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={setup.upgrades[key]}
                    onChange={(e) =>
                      setCustomUpgrades((all) => ({
                        ...all,
                        [key]: e.target.checked,
                      }))
                    }
                    className="mt-1 accent-emerald-500"
                  />
                  <span className="text-sm text-gray-300">
                    {label}
                    <span className="block text-xs text-gray-500">{effect}</span>
                  </span>
                </label>
              )
            )}
          </div>
        </fieldset>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
        <div className={`${CARD} lg:col-span-3 min-w-0`}>
          <PetTasksTable
            rows={rows}
            selectedKey={selected.task.key}
            onSelect={setSelectedKey}
            usesMarket={usesMarket}
          />
        </div>
        <div className={`${CARD} lg:col-span-2 min-w-0`}>
          <PetResults
            row={selected}
            plan={getPetPlan(selected.task, goal, currentXp, setup)}
            currentXp={currentXp}
          />
        </div>
      </div>
    </div>
  );
}
