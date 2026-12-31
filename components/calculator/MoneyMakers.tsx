"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  useLatestPricesQuery,
  useMarketSummaryQuery,
} from "@/hooks/queries/useMarketPricesQuery";
import type { SkillType } from "@/types/calculator.types";
import type { Player } from "@/types/player.types";
import {
  getMoneyMakers,
  keepBestPerSkill,
  type MoneyMaker,
  type PriceMode,
} from "@/utils/calculator/moneyMakers";
import { toLeaderboardMode } from "@/utils/player/leaderboardMode";
import { CalculatorCard, CardTitle } from "./CalculatorPanel";
import MoneyMakersTable from "./MoneyMakersTable";

const SELECT =
  "w-full px-3 py-2.5 bg-black/90 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500/50 transition-all";
const LABEL = "block text-sm font-medium text-gray-400 mb-2";

type View = "best" | "all" | SkillType;
type SortKey = "gold" | "xp";

const COMPARE: Record<SortKey, (a: MoneyMaker, b: MoneyMaker) => number> = {
  gold: (a, b) => b.goldPerHour - a.goldPerHour,
  xp: (a, b) => b.xpPerHour - a.xpPerHour,
};

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  effect: string;
}

function Toggle({ checked, onChange, label, effect }: ToggleProps) {
  return (
    <label className="flex items-start gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-colors cursor-pointer">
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

const Message = ({ children }: { children: ReactNode }) => (
  <p className="py-12 text-center text-gray-400">{children}</p>
);

export default function MoneyMakers({ player }: { player?: Player }) {
  const [mode, setMode] = useState<PriceMode>(
    toLeaderboardMode(player?.gameMode) === "default" ? "market" : "ironman"
  );
  const [view, setView] = useState<View>("best");
  const [sortBy, setSortBy] = useState<SortKey>("gold");
  const [showLocked, setShowLocked] = useState(false);
  const [showHardToTrade, setShowHardToTrade] = useState(false);
  const [showMaterials, setShowMaterials] = useState(false);
  const [capes, setCapes] = useState(false);
  const [outfits, setOutfits] = useState(false);

  const usesMarket = mode === "market";
  const { data: prices, error: pricesError } = useLatestPricesQuery(usesMarket);
  const { data: summary, error: summaryError } =
    useMarketSummaryQuery(usesMarket);
  // Without volumes, prices nobody trades at would top the list
  const isLoading =
    usesMarket &&
    ((!prices && !pricesError) || (!summary && !summaryError));
  const hasPrices = !usesMarket || Boolean(prices);

  const methods = useMemo(
    () =>
      hasPrices
        ? getMoneyMakers({
            player,
            mode,
            prices: prices ?? [],
            summary: usesMarket ? summary : undefined,
            capes,
            outfits,
          })
        : [],
    [player, mode, usesMarket, hasPrices, prices, summary, capes, outfits]
  );
  const skills = [...new Set(methods.map(({ skill }) => skill))].sort();

  const sorted = methods
    .filter(
      (method) =>
        (showLocked || method.unlocked) &&
        (usesMarket
          ? showHardToTrade || !method.hardToTrade
          : showMaterials || !method.needsMaterials) &&
        (view === "best" || view === "all" || method.skill === view)
    )
    .sort(COMPARE[sortBy]);
  const rows = view === "best" ? keepBestPerSkill(sorted) : sorted;

  return (
    <div className="space-y-6">
      <CalculatorCard>
        <CardTitle className="mb-6">Options</CardTitle>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label htmlFor="moneyView" className={LABEL}>
              Show
            </label>
            <select
              id="moneyView"
              value={view}
              onChange={(e) => setView(e.target.value as View)}
              className={SELECT}
            >
              <option value="best">Best of each skill</option>
              <option value="all">All tasks</option>
              {skills.map((skill) => (
                <option key={skill} value={skill}>
                  {skill[0].toUpperCase() + skill.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="moneySort" className={LABEL}>
              Sort by
            </label>
            <select
              id="moneySort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className={SELECT}
            >
              <option value="gold">Gold per hour</option>
              <option value="xp">XP per hour</option>
            </select>
          </div>
          <div>
            <label htmlFor="moneyPrices" className={LABEL}>
              Prices
            </label>
            <select
              id="moneyPrices"
              value={mode}
              onChange={(e) => setMode(e.target.value as PriceMode)}
              className={SELECT}
            >
              <option value="market">Player market or game shop</option>
              <option value="ironman">Ironman (game shop only)</option>
            </select>
          </div>
        </div>

        <fieldset className="mt-6 pt-6 border-t border-white/5">
          <legend className="sr-only">Options</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {player && (
              <>
                <Toggle
                  checked={showLocked}
                  onChange={setShowLocked}
                  label="Locked tasks"
                  effect="Also show tasks above your level"
                />
                <Toggle
                  checked={capes}
                  onChange={setCapes}
                  label="Skill capes"
                  effect="Best cape for each skill's level"
                />
              </>
            )}
            <Toggle
              checked={outfits}
              onChange={setOutfits}
              label="Skilling outfits"
              effect="All pieces, 2% speed each"
            />
            {usesMarket ? (
              <Toggle
                checked={showHardToTrade}
                onChange={setShowHardToTrade}
                label="Hard to trade"
                effect="Also show items with too few trades"
              />
            ) : (
              <Toggle
                checked={showMaterials}
                onChange={setShowMaterials}
                label="Tasks with materials"
                effect="Time to gather them is not counted"
              />
            )}
          </div>
        </fieldset>
      </CalculatorCard>

      <CalculatorCard>
        <CardTitle className="mb-6">{sortBy === "gold" ? "Most Profitable Tasks" : "Fastest XP"}</CardTitle>
        {usesMarket && summaryError && hasPrices && (
          <p className="mb-4 text-sm text-amber-300">
            Failed to load trade volumes, so some items below may be hard to
            sell.
          </p>
        )}
        {isLoading && <Message>Loading market prices...</Message>}
        {!isLoading && !hasPrices && (
          <Message>
            Market prices failed to load. Try again later or switch to ironman
            prices.
          </Message>
        )}
        {!isLoading && hasPrices && rows.length === 0 && (
          <Message>No tasks match these options.</Message>
        )}
        {!isLoading && rows.length > 0 && (
          <MoneyMakersTable rows={rows} showDemand={usesMarket} />
        )}
      </CalculatorCard>
    </div>
  );
}
