"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Field from "@/components/ui/Field";
import Notice from "@/components/ui/Notice";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import Select from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import { useLatestPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import {
  useLoadouts,
  type EnchantmentSource,
  type GearSetup,
} from "@/hooks/useLoadouts";
import type { ClanData } from "@/types/clan.types";
import type {
  CombatGoal,
  CombatPotions,
  CombatSetup,
  CombatSkill,
  CombatUpgrades,
} from "@/types/combat.types";
import type { PriceSource } from "@/types/pet.types";
import type { Player } from "@/types/player.types";
import {
  COMBAT_SKILLS,
  ENEMIES,
  getCombatResult,
  getCombatUpgrades,
  getLevelsFromPlayer,
  getGear,
} from "@/utils/calculator/combatCalculator";
import { formatGold, formatNumber } from "@/utils/calculator/format";
import { createMarketPrice, getGamePrice } from "@/utils/calculator/petCalculator";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";
import { capitalize } from "@/utils/format";
import CombatResults from "./CombatResults";
import EnemiesTable, {
  COMPARE_ENEMIES,
  EnemyIcon,
  type EnemyRow,
} from "./EnemiesTable";
import GearPicker from "./GearPicker";
import Loadouts, { type LoadoutRow } from "./Loadouts";
import PriceSelect from "./PriceSelect";

const SKILL_SIZE = 32;
const BEST_SIZE = 56;

const MAX_ROYAL_EXTERMINATION = 20;

type ToggleUpgrade = Exclude<keyof CombatUpgrades, "royalExtermination">;

const UPGRADES: { key: ToggleUpgrade; label: string; effect: string }[] = [
  {
    key: "principlesOfCombat",
    label: "Principles of Combat",
    effect: "Hits are at least 5% of the max hit",
  },
  { key: "getUp", label: "Get Up", effect: "Clan: enemies return 50% faster" },
  {
    key: "bullseye",
    label: "Bullseye",
    effect: "Clan: +20% archery strength from gear",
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

const GOALS: { value: CombatGoal; label: string }[] = [
  { value: "none", label: "XP and loot" },
  { value: "assignment", label: "Exterminating assignment" },
  { value: "quest", label: "Daily or weekly quest" },
  { value: "clanQuest", label: "Clan quest" },
];

const ENCHANTMENTS: { value: EnchantmentSource; label: string }[] = [
  { value: "saved", label: "Saved with the loadout" },
  { value: "profile", label: "From the profile" },
  { value: "none", label: "None" },
  { value: "full", label: "All combat enchantments" },
];

const clampLevel = (text: string, max = MAX_LEVEL, min = 1) =>
  Math.min(max, Math.max(min, Math.floor(Number(text)) || min));

interface BestEnemyProps {
  title: string;
  row: EnemyRow | undefined;
  value: (row: EnemyRow) => string;
  onSelect: (id: number) => void;
}

function BestEnemy({ title, row, value, onSelect }: BestEnemyProps) {
  if (!row) return null;
  return (
    <li className="ic-pcard ic-pcard-link">
      <div className="ic-pcard-top items-center">
        <EnemyIcon enemy={row.enemy} size={BEST_SIZE} />
        <div>
          <p className="ic-small ic-muted">{title}</p>
          <button
            type="button"
            onClick={() => onSelect(row.enemy.id)}
            className="ic-cover ic-h3 text-left"
          >
            {row.enemy.name}
          </button>
          <p className="ic-strong text-accent-text">{value(row)}</p>
        </div>
      </div>
    </li>
  );
}

interface CombatCalculatorProps {
  /** Without a player everything is entered by hand. */
  player?: Player;
  clan?: ClanData;
}

export default function CombatCalculator({ player, clan }: CombatCalculatorProps) {
  const loadouts = useLoadouts(player);
  const { active, current, worn, enchantmentSource } = loadouts;
  // Kept as typed, so that a level can be deleted and written again
  const [customLevels, setCustomLevels] = useState<
    Partial<Record<CombatSkill, string>>
  >({});
  const [customUpgrades, setCustomUpgrades] = useState<Partial<CombatUpgrades>>({});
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

  const setup: CombatSetup = useMemo(() => {
    const typedLevels = Object.fromEntries(
      Object.entries(customLevels).map(([skill, text]) => [
        skill,
        clampLevel(text),
      ])
    );
    return {
      levels: { ...getLevelsFromPlayer(player), ...typedLevels },
      ...current,
      upgrades: { ...getCombatUpgrades(player, clan), ...customUpgrades },
      goal,
      dailyBoost,
    };
  }, [
    player,
    clan,
    current,
    customLevels,
    customUpgrades,
    goal,
    dailyBoost,
  ]);

  // The results follow a moment later, so that typing never waits for them
  const calculatedSetup = useDeferredValue(setup);
  const onAssignment = calculatedSetup.goal === "assignment";
  const getPrice = useMemo(
    () => (usesMarket && prices ? createMarketPrice(prices) : getGamePrice),
    [usesMarket, prices]
  );
  const rows: EnemyRow[] = useMemo(
    () =>
      ENEMIES.filter(
        (enemy) =>
          (!onAssignment || enemy.assignable) && (withBosses || !enemy.boss)
      ).map((enemy) => ({
        enemy,
        result: getCombatResult(calculatedSetup, enemy, getPrice),
        unlocked:
          calculatedSetup.levels.exterminating >=
          (enemy.exterminatingLevel ?? 0),
      })),
    [calculatedSetup, onAssignment, withBosses, getPrice]
  );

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

  // The chosen one shows what is on the page, with changes not saved yet
  const loadoutRows = [
    { name: undefined, setup: worn },
    ...loadouts.setups,
  ].map(({ name, setup: saved }): LoadoutRow => {
    const isActive = name === active?.name;
    const gear: GearSetup = isActive ? current : saved;
    return {
      name,
      weaponId: gear.loadout.rightHand,
      result: isActive
        ? selected.result
        : getCombatResult({ ...calculatedSetup, ...gear }, selected.enemy, getPrice),
    };
  });

  // Kept between renders, because the table skips those where nothing changed
  const tableFooter = useMemo(
    () => (
      <>
        {!onAssignment && (
          <Toggle
            label="Show bosses that need a key for every fight"
            isOn={withBosses}
            onChange={setWithBosses}
          />
        )}
        <p className="ic-small ic-muted">
          XP goes to the combat skill you train. Health gets another quarter of
          it. Gold is the value of the loot, without food, ammunition and
          potions. The best enemies leave out those that can kill you in one
          hit.
          {usesMarket &&
            " Rare items may sell only a few times a day, so check the demand first."}
        </p>
      </>
    ),
    [onAssignment, withBosses, usesMarket]
  );

  return (
    <>
      <Panel
        title="Your gear"
        action={
          <p className="ic-small ic-muted">Pick a slot to change the item</p>
        }
      >
        <Loadouts
          loadouts={loadouts}
          rows={loadoutRows}
          enemyName={selected.enemy.name}
          hasPlayer={Boolean(player)}
        />
        {!getGear(setup.loadout.rightHand) && (
          <div className="mb-4">
            <Notice>
              {active
                ? `${active.name} has no weapon. Pick the one used for fighting.`
                : player
                  ? `${player.username} is not wearing a weapon right now. Pick the one used for fighting, or a saved loadout.`
                  : "Load a profile above or pick a weapon to start."}
            </Notice>
          </div>
        )}
        <GearPicker
          loadout={setup.loadout}
          worn={worn.loadout}
          onChange={loadouts.changeGear}
        />
      </Panel>

      <Panel title="Levels and boosts">
        <div className="ic-levelinputs">
          {COMBAT_SKILLS.map((skill) => (
            <label key={skill}>
              <Pic src={`/skills/${skill}.png`} size={SKILL_SIZE} />
              {capitalize(skill)}
              <input
                type="number"
                min={1}
                max={MAX_LEVEL}
                value={customLevels[skill] ?? setup.levels[skill]}
                onChange={(event) =>
                  setCustomLevels((all) => ({
                    ...all,
                    [skill]: event.target.value,
                  }))
                }
                className="ic-input"
              />
            </label>
          ))}
        </div>

        <div className="ic-form ic-divided">
          <Select
            id="combatGoal"
            label="Fighting for"
            value={goal}
            onChange={setGoal}
            options={GOALS}
          />
          <Select
            id="combatEnchantments"
            label="Jewellery enchantments"
            value={enchantmentSource}
            onChange={(source) =>
              loadouts.change({ enchantmentSource: source })
            }
            options={ENCHANTMENTS.filter(
              ({ value }) =>
                (value !== "profile" || player) &&
                (value !== "saved" || typeof active?.enchantments === "object")
            )}
          />
          <Field
            id="combatRoyal"
            label="Royal Extermination tier (clan)"
            type="number"
            min={0}
            max={MAX_ROYAL_EXTERMINATION}
            value={setup.upgrades.royalExtermination}
            onChange={(text) =>
              setCustomUpgrades((all) => ({
                ...all,
                royalExtermination: clampLevel(text, MAX_ROYAL_EXTERMINATION, 0),
              }))
            }
          />
          <PriceSelect
            id="combatPrices"
            label="Loot prices"
            value={priceSource}
            onChange={setPriceSource}
            isLoading={usesMarket && !prices && loadingPrices}
            isError={usesMarket && !prices && Boolean(pricesError)}
          />
        </div>

        <details className="ic-divided">
          <summary className="ic-link cursor-pointer">
            Potions, upgrades and the daily boost
          </summary>
          <div className="ic-form mt-4">
            {POTIONS.map(({ key, label, effect }) => (
              <Toggle
                key={key}
                label={`Potion of ${label}`}
                note={effect}
                isOn={current.potions[key]}
                onChange={(isOn) =>
                  loadouts.change({
                    potions: { ...current.potions, [key]: isOn },
                  })
                }
              />
            ))}
            {UPGRADES.map(({ key, label, effect }) => (
              <Toggle
                key={key}
                label={label}
                note={effect}
                isOn={setup.upgrades[key]}
                onChange={(isOn) =>
                  setCustomUpgrades((all) => ({ ...all, [key]: isOn }))
                }
              />
            ))}
            <Toggle
              label="Daily boost"
              note="+30% XP"
              isOn={dailyBoost}
              onChange={setDailyBoost}
            />
          </div>
        </details>
      </Panel>

      <ul aria-label="Best enemies" className="ic-two-sm empty:hidden">
        <BestEnemy
          title="Best XP"
          row={bestXp}
          value={({ result }) => `${formatNumber(result.xpPerHour)} XP per hour`}
          onSelect={setSelectedId}
        />
        <BestEnemy
          title="Best Exterminating XP"
          row={bestExterminating}
          value={({ result }) =>
            `${formatNumber(result.exterminatingXpPerHour)} XP per hour`
          }
          onSelect={setSelectedId}
        />
        <BestEnemy
          title="Best gold"
          row={bestGold}
          value={({ result }) =>
            `${formatGold(result.goldPerHour)} gold per hour`
          }
          onSelect={setSelectedId}
        />
      </ul>

      <div className="ic-split">
        <EnemiesTable
          rows={rows}
          selectedId={selected.enemy.id}
          onSelect={setSelectedId}
          onAssignment={onAssignment}
          footer={tableFooter}
        />
        <CombatResults row={selected} />
      </div>
    </>
  );
}
