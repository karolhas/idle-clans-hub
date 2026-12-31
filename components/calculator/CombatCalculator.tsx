"use client";

import Image from "next/image";
import { useDeferredValue, useMemo, useState } from "react";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import type { ClanData } from "@/types/clan.types";
import type {
  CombatGoal,
  CombatPotions,
  CombatSetup,
  CombatSkill,
  CombatUpgrades,
  Loadout,
} from "@/types/combat.types";
import type { PriceSource } from "@/types/pet.types";
import type { Player } from "@/types/player.types";
import {
  COMBAT_SKILLS,
  ENEMIES,
  getCombatResult,
  getCombatUpgrades,
  getFullEnchantments,
  getLevelsFromPlayer,
  getGear,
  getLoadoutFromPlayer,
} from "@/utils/calculator/combatCalculator";
import { formatGold, formatNumber } from "@/utils/calculator/format";
import { createMarketPrice, getGamePrice } from "@/utils/calculator/petCalculator";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";
import CalculatorPanel, {
  CalculatorCard,
  getClanLabel,
} from "./CalculatorPanel";
import CombatResults from "./CombatResults";
import EnemiesTable, {
  COMPARE_ENEMIES,
  EnemyIcon,
  type EnemyRow,
} from "./EnemiesTable";
import GearPicker from "./GearPicker";

const INPUT =
  "w-full px-3 py-2.5 bg-black/30 [&_option]:bg-black border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all";
const LABEL = "block text-sm font-medium text-gray-400 mb-2";
const SECTION = "mt-6 pt-6 border-t border-white/5";

const MAX_ROYAL_EXTERMINATION = 20;

type ToggleUpgrade = Exclude<keyof CombatUpgrades, "royalExtermination">;

const UPGRADES: { key: ToggleUpgrade; label: string; effect: string }[] = [
  {
    key: "principlesOfCombat",
    label: "Principles of Combat",
    effect: "Hits are at least 5% of the max hit",
  },
  { key: "getUp", label: "Get Up (clan)", effect: "Enemies return 50% faster" },
  {
    key: "bullseye",
    label: "Bullseye (clan)",
    effect: "+20% archery strength from gear",
  },
  {
    key: "monsterHunter",
    label: "Monster Hunter",
    effect: "+20% damage in clan quests",
  },
  {
    key: "bountyHunter",
    label: "Bounty Hunter",
    effect: "+10% offensive stats on assignments",
  },
  {
    key: "powerOfTheMoon",
    label: "Power of the Moon",
    effect: "Doubles the Bloodmoon Helmet's bonus",
  },
  {
    key: "bloodmoonExterminator",
    label: "Bloodmoon Exterminator",
    effect: "+10% exterminating XP",
  },
];

const POTIONS: { key: keyof CombatPotions; label: string; effect: string }[] = [
  { key: "swiftness", label: "Swiftness", effect: "10% faster attacks" },
  {
    key: "resurrection",
    label: "Resurrection",
    effect: "Enemies return 40% faster",
  },
  {
    key: "purePower",
    label: "Pure Power",
    effect: "+20% melee damage and accuracy",
  },
  {
    key: "greatSight",
    label: "Great Sight",
    effect: "+10% archery damage and accuracy",
  },
  {
    key: "darkMagic",
    label: "Dark Magic",
    effect: "25% chance of +105% magic damage",
  },
  {
    key: "ancientKnowledge",
    label: "Ancient Knowledge",
    effect: "50% stronger enchantments",
  },
];

const NO_POTIONS: CombatPotions = {
  swiftness: false,
  resurrection: false,
  purePower: false,
  greatSight: false,
  darkMagic: false,
  ancientKnowledge: false,
};

const GOALS: { value: CombatGoal; label: string }[] = [
  { value: "none", label: "XP and loot" },
  { value: "assignment", label: "Exterminating assignment" },
  { value: "quest", label: "Daily or weekly quest" },
  { value: "clanQuest", label: "Clan quest" },
];

type EnchantmentSource = "profile" | "none" | "full";

const clampLevel = (text: string, max = MAX_LEVEL, min = 1) =>
  Math.min(max, Math.max(min, Math.floor(Number(text)) || min));

interface ToggleProps {
  label: string;
  effect: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function Toggle({ label, effect, checked, onChange }: ToggleProps) {
  return (
    <label className="flex items-start gap-3 p-3 rounded-xl bg-black/30 border border-white/10 hover:border-emerald-500/30 transition-colors cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 accent-emerald-500"
      />
      <span className="text-sm text-gray-300">
        {label}
        <span className="block text-xs text-gray-500">{effect}</span>
      </span>
    </label>
  );
}

interface BestEnemyProps {
  title: string;
  row: EnemyRow | undefined;
  value: (row: EnemyRow) => string;
  onSelect: (id: number) => void;
}

function BestEnemy({ title, row, value, onSelect }: BestEnemyProps) {
  if (!row) return null;
  return (
    <button
      type="button"
      onClick={() => onSelect(row.enemy.id)}
      className="bg-black/30 p-4 sm:p-6 rounded-2xl border border-white/10 hover:border-teal-500/50 transition-colors flex items-center gap-4 text-left"
    >
      <EnemyIcon enemy={row.enemy} size={56} />
      <span>
        <span className="block text-xs uppercase tracking-wider text-gray-400">
          {title}
        </span>
        <span className="block text-lg font-bold text-white">
          {row.enemy.name}
        </span>
        <span className="block text-sm text-emerald-400">{value(row)}</span>
      </span>
    </button>
  );
}

interface CombatCalculatorProps {
  /** Without a player everything is entered by hand. */
  player?: Player;
  clan?: ClanData;
}

export default function CombatCalculator({ player, clan }: CombatCalculatorProps) {
  const [customLoadout, setLoadout] = useState<Loadout>();
  // Kept as typed, so that a level can be deleted and written again
  const [customLevels, setCustomLevels] = useState<
    Partial<Record<CombatSkill, string>>
  >({});
  const [customUpgrades, setCustomUpgrades] = useState<Partial<CombatUpgrades>>({});
  const [potions, setPotions] = useState(NO_POTIONS);
  const [enchantmentSource, setEnchantmentSource] = useState<EnchantmentSource>(
    player ? "profile" : "none"
  );
  const [goal, setGoal] = useState<CombatGoal>("none");
  const [dailyBoost, setDailyBoost] = useState(false);
  const [withBosses, setWithBosses] = useState(false);
  const [priceSource, setPriceSource] = useState<PriceSource>("game");
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const usesMarket = priceSource === "market";
  const {
    data: prices,
    isFetching: loadingPrices,
    error: pricesError,
  } = useLatestPricesQuery(usesMarket);

  const worn = useMemo(() => getLoadoutFromPlayer(player), [player]);
  const setup: CombatSetup = useMemo(() => {
    const loadout = customLoadout ?? worn;
    const enchantments = {
      profile: player?.enchantmentBoosts ?? {},
      none: {},
      full: getFullEnchantments(loadout),
    }[enchantmentSource];
    const typedLevels = Object.fromEntries(
      Object.entries(customLevels).map(([skill, text]) => [
        skill,
        clampLevel(text),
      ])
    );
    return {
      levels: { ...getLevelsFromPlayer(player), ...typedLevels },
      loadout,
      enchantments,
      upgrades: { ...getCombatUpgrades(player, clan), ...customUpgrades },
      potions,
      goal,
      dailyBoost,
    };
  }, [
    player,
    worn,
    clan,
    customLoadout,
    customLevels,
    customUpgrades,
    potions,
    enchantmentSource,
    goal,
    dailyBoost,
  ]);

  // The results follow a moment later, so that typing never waits for them
  const calculatedSetup = useDeferredValue(setup);
  const onAssignment = calculatedSetup.goal === "assignment";
  const rows: EnemyRow[] = useMemo(() => {
    const getPrice =
      usesMarket && prices ? createMarketPrice(prices) : getGamePrice;
    return ENEMIES.filter(
      (enemy) =>
        (!onAssignment || enemy.assignable) && (withBosses || !enemy.boss)
    ).map((enemy) => ({
      enemy,
      result: getCombatResult(calculatedSetup, enemy, getPrice),
      unlocked:
        calculatedSetup.levels.exterminating >= (enemy.exterminatingLevel ?? 0),
    }));
  }, [calculatedSetup, onAssignment, withBosses, usesMarket, prices]);

  const survivable = rows.filter(
    ({ unlocked, result }) => unlocked && !result.deadly
  );
  const findBest = (compare: (a: EnemyRow, b: EnemyRow) => number) =>
    [...survivable].sort(compare)[0] as EnemyRow | undefined;
  const bestXp = findBest(COMPARE_ENEMIES.xp);
  const bestGold = findBest(COMPARE_ENEMIES.gold);
  const bestExterminating = onAssignment
    ? findBest(COMPARE_ENEMIES.exterminating)
    : undefined;
  const selected =
    rows.find(({ enemy }) => enemy.id === selectedId) ?? bestXp ?? rows[0];

  return (
    <CalculatorPanel
      title={player ? `${player.username}'s Combat` : "Combat"}
      subtitle={
        player
          ? getClanLabel(player)
          : "Load your profile or pick your gear below"
      }
    >
      <div>
        {!getGear(setup.loadout.rightHand) && (
          <p className="mb-4 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-sm">
            {player
              ? `${player.username} is not wearing a weapon right now. Pick the one used for fighting.`
              : "Load a profile above or pick a weapon to start."}
          </p>
        )}
        <p className="mb-4 text-sm text-gray-400">
          Click a slot to change the item.
        </p>
        <GearPicker
          loadout={setup.loadout}
          worn={worn}
          onChange={setLoadout}
        />

        <fieldset className={SECTION}>
          <legend className="sr-only">Levels</legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {COMBAT_SKILLS.map((skill) => (
              <label
                key={skill}
                className="flex flex-col items-center p-3 rounded-xl bg-black/30 border border-white/10 hover:border-white/20 transition-colors"
              >
                <Image
                  src={`/skills/${skill}.png`}
                  alt=""
                  width={40}
                  height={40}
                  className="w-10 h-10 mb-2 object-contain drop-shadow-md"
                />
                <span className="mb-2 text-xs font-medium text-gray-400 capitalize tracking-wide">
                  {skill}
                </span>
                <input
                  type="number"
                  min={1}
                  max={MAX_LEVEL}
                  value={customLevels[skill] ?? setup.levels[skill]}
                  onChange={(e) =>
                    setCustomLevels((all) => ({
                      ...all,
                      [skill]: e.target.value,
                    }))
                  }
                  className={`${INPUT} text-center`}
                />
              </label>
            ))}
          </div>
        </fieldset>

        <div
          className={`${SECTION} grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6`}
        >
          <div>
            <label htmlFor="combatGoal" className={LABEL}>
              Fighting For
            </label>
            <select
              id="combatGoal"
              value={goal}
              onChange={(e) => setGoal(e.target.value as CombatGoal)}
              className={INPUT}
            >
              {GOALS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="combatEnchantments" className={LABEL}>
              Jewellery Enchantments
            </label>
            <select
              id="combatEnchantments"
              value={enchantmentSource}
              onChange={(e) =>
                setEnchantmentSource(e.target.value as EnchantmentSource)
              }
              className={INPUT}
            >
              {player && <option value="profile">From the profile</option>}
              <option value="none">None</option>
              <option value="full">All combat enchantments</option>
            </select>
          </div>
          <div>
            <label htmlFor="combatRoyal" className={LABEL}>
              Royal Extermination Tier (clan)
            </label>
            <input
              id="combatRoyal"
              type="number"
              min={0}
              max={MAX_ROYAL_EXTERMINATION}
              value={setup.upgrades.royalExtermination}
              onChange={(e) =>
                setCustomUpgrades((all) => ({
                  ...all,
                  royalExtermination: clampLevel(
                    e.target.value,
                    MAX_ROYAL_EXTERMINATION,
                    0
                  ),
                }))
              }
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor="combatPrices" className={LABEL}>
              Loot Prices
            </label>
            <select
              id="combatPrices"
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

        <details className={SECTION}>
          <summary className="cursor-pointer text-sm font-medium text-emerald-400">
            Potions, upgrades and boosts
          </summary>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {POTIONS.map(({ key, label, effect }) => (
              <Toggle
                key={key}
                label={`Potion of ${label}`}
                effect={effect}
                checked={potions[key]}
                onChange={(checked) =>
                  setPotions((all) => ({ ...all, [key]: checked }))
                }
              />
            ))}
            {UPGRADES.map(({ key, label, effect }) => (
              <Toggle
                key={key}
                label={label}
                effect={effect}
                checked={setup.upgrades[key]}
                onChange={(checked) =>
                  setCustomUpgrades((all) => ({ ...all, [key]: checked }))
                }
              />
            ))}
            <Toggle
              label="Daily Boost"
              effect="+30% XP"
              checked={dailyBoost}
              onChange={setDailyBoost}
            />
          </div>
        </details>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8 empty:hidden">
        <BestEnemy
          title="Best XP"
          row={bestXp}
          value={({ result }) => `${formatNumber(result.xpPerHour)} XP/h`}
          onSelect={setSelectedId}
        />
        <BestEnemy
          title="Best Exterminating XP"
          row={bestExterminating}
          value={({ result }) =>
            `${formatNumber(result.exterminatingXpPerHour)} XP/h`
          }
          onSelect={setSelectedId}
        />
        <BestEnemy
          title="Best Gold"
          row={bestGold}
          value={({ result }) => `${formatGold(result.goldPerHour)} gold/h`}
          onSelect={setSelectedId}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8 items-start">
        <CalculatorCard className="lg:col-span-2 min-w-0">
          <EnemiesTable
            rows={rows}
            selectedId={selected?.enemy.id}
            onSelect={setSelectedId}
            onAssignment={onAssignment}
          />
          {!onAssignment && (
            <label className="mt-4 flex items-center gap-2 text-sm text-gray-300 cursor-pointer">
              <input
                type="checkbox"
                checked={withBosses}
                onChange={(e) => setWithBosses(e.target.checked)}
                className="accent-emerald-500"
              />
              Show bosses that need a key for every fight
            </label>
          )}
          <p className="mt-4 text-xs text-gray-500">
            XP goes to the combat skill you train. Health gets another quarter of
            it. Gold is the value of the loot, without food, ammunition and
            potions. The best enemies leave out those that can kill you in one
            hit.
            {usesMarket &&
              " Rare items may sell only a few times a day, so check the demand first."}
          </p>
        </CalculatorCard>
        <CalculatorCard className="min-w-0">
          {selected && <CombatResults row={selected} />}
        </CalculatorCard>
      </div>
    </CalculatorPanel>
  );
}
