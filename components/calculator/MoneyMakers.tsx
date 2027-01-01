"use client";

import { useMemo, useState } from "react";
import EmptyState from "@/components/ui/EmptyState";
import Notice from "@/components/ui/Notice";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import Toggle from "@/components/ui/Toggle";
import {
  useLatestPricesQuery,
  useMarketSummaryQuery,
} from "@/hooks/queries/useMarketPricesQuery";
import { useMyLoadouts } from "@/hooks/useMyLoadouts";
import type { SkillType } from "@/types/calculator.types";
import type { Player } from "@/types/player.types";
import {
  getMoneyMakers,
  keepBestPerSkill,
  type MoneyMaker,
  type PriceMode,
} from "@/utils/calculator/moneyMakers";
import { capitalize } from "@/utils/format";
import { toLeaderboardMode } from "@/utils/player/leaderboardMode";
import MoneyMakersTable, { type SortKey } from "./MoneyMakersTable";

type View = "best" | "all" | SkillType;

const COMPARE: Record<SortKey, (a: MoneyMaker, b: MoneyMaker) => number> = {
  gold: (a, b) => b.goldPerHour - a.goldPerHour,
  xp: (a, b) => b.xpPerHour - a.xpPerHour,
};

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "gold", label: "Gold per hour" },
  { value: "xp", label: "XP per hour" },
];

const PRICE_OPTIONS: { value: PriceMode; label: string }[] = [
  { value: "market", label: "Player market or game shop" },
  { value: "ironman", label: "Ironman (game shop only)" },
];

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

  const loadouts = useMyLoadouts(player?.username);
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
            loadouts,
            capes,
            outfits,
          })
        : [],
    [
      player,
      mode,
      usesMarket,
      hasPrices,
      prices,
      summary,
      loadouts,
      capes,
      outfits,
    ]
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
    <>
      <section aria-label="Options" className="ic-panel">
        <div className="ic-form">
          <Select<View>
            id="moneyView"
            label="Show"
            value={view}
            onChange={setView}
            options={[
              { value: "best", label: "Best of each skill" },
              { value: "all", label: "All tasks" },
              ...skills.map((skill) => ({
                value: skill,
                label: capitalize(skill),
              })),
            ]}
          />
          <Select
            id="moneySort"
            label="Sort by"
            value={sortBy}
            onChange={setSortBy}
            options={SORT_OPTIONS}
          />
          <Select
            id="moneyPrices"
            label="Prices"
            value={mode}
            onChange={setMode}
            options={PRICE_OPTIONS}
          />
        </div>
        <div className="ic-form mt-4">
          {player && (
            <>
              <Toggle
                label="Locked tasks"
                note="Also tasks above your level"
                isOn={showLocked}
                onChange={setShowLocked}
              />
              <Toggle
                label="Skill capes"
                note="As if you wore the best one"
                isOn={capes}
                onChange={setCapes}
              />
            </>
          )}
          <Toggle
            label="Skilling outfits"
            note={player ? "As if you wore all pieces" : "All pieces, 2% speed each"}
            isOn={outfits}
            onChange={setOutfits}
          />
          {usesMarket ? (
            <Toggle
              label="Hard to trade"
              note="Also items with too few trades"
              isOn={showHardToTrade}
              onChange={setShowHardToTrade}
            />
          ) : (
            <Toggle
              label="Tasks with materials"
              note="Time to gather them is not counted"
              isOn={showMaterials}
              onChange={setShowMaterials}
            />
          )}
        </div>
      </section>

      {usesMarket && summaryError && hasPrices && (
        <Notice>
          Trade volumes did not load, so some items below may be hard to sell.
        </Notice>
      )}
      {isLoading && <Skeleton label="Loading market prices" height={480} />}
      {!isLoading && !hasPrices && (
        <EmptyState title="Market prices did not load." isError>
          Try again later, or switch to ironman prices.
        </EmptyState>
      )}
      {!isLoading && hasPrices && rows.length === 0 && (
        <EmptyState title="No tasks match these options.">
          Turn on more kinds of tasks above, or show all tasks.
        </EmptyState>
      )}
      {!isLoading && rows.length > 0 && (
        <MoneyMakersTable
          rows={rows}
          sortBy={sortBy}
          onSort={setSortBy}
          showDemand={usesMarket}
          hasPlayer={Boolean(player)}
        />
      )}
    </>
  );
}
