"use client";

import { useEffect, useRef, useState } from "react";
import { TbRefresh } from "react-icons/tb";
import EmptyState from "@/components/ui/EmptyState";
import Segmented from "@/components/ui/Segmented";
import Select from "@/components/ui/Select";
import Skeleton from "@/components/ui/Skeleton";
import {
  usePetLeaderboardQuery,
  usePlayerLeaderboardQuery,
} from "@/hooks/queries/useLeaderboardProfileQuery";
import { useLeaderboardQuery } from "@/hooks/queries/useLeaderboardQuery";
import { useCharacters } from "@/lib/store/characters";
import type {
  EntityType,
  GameMode,
  LeaderboardProfile,
  LeaderboardStat,
} from "@/types/leaderboard.types";
import { formatNumber } from "@/utils/format";
import {
  ENTITY_TYPES,
  GAME_MODES,
  getRankingGroups,
  TOTAL_LEVEL,
} from "@/utils/rankings";
import LeaderboardTable from "./LeaderboardTable";

/** Places above the player's own that show who is just ahead. */
const PLACES_AHEAD = 10;
const NAMES: Record<EntityType, string> = {
  player: "players",
  clan: "clans",
  pet: "pets",
};

const getRank = (
  profile: LeaderboardProfile | null | undefined,
  stat: LeaderboardStat
): number | undefined =>
  stat === TOTAL_LEVEL
    ? profile?.totalLevelResult?.rank
    : profile?.fields?.[stat]?.rank;

export default function Rankings() {
  const [entityType, setEntityType] = useState<EntityType>("player");
  const [gameMode, setGameMode] = useState<GameMode>("default");
  const [stat, setStat] = useState<LeaderboardStat>(TOTAL_LEVEL);
  const [startRank, setStartRank] = useState(1);
  const ownRowRef = useRef<HTMLTableRowElement>(null);

  const groups = getRankingGroups(entityType);
  const category =
    groups.find(({ options }) => options.some(({ value }) => value === stat))
      ?.category ?? "skills";

  const { active, list } = useCharacters();
  const ownName =
    entityType === "clan"
      ? list.find(({ name }) => name === active)?.clan
      : (active ?? undefined);
  const { data: playerProfile } = usePlayerLeaderboardQuery(
    entityType === "player" ? ownName : undefined,
    gameMode
  );
  const { data: petProfile } = usePetLeaderboardQuery(
    entityType === "pet" ? ownName : undefined,
    gameMode
  );
  const ownRank = getRank(
    entityType === "pet" ? petProfile : playerProfile,
    stat
  );

  const {
    entries,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMoreData,
    lastUpdated,
    forceRefresh,
  } = useLeaderboardQuery(gameMode, entityType, category, stat, startRank);

  const isAtOwnPlace = startRank > 1;
  const isReady = entries.length > 0;
  useEffect(() => {
    if (isAtOwnPlace && isReady) {
      ownRowRef.current?.scrollIntoView({ block: "center" });
    }
  }, [isAtOwnPlace, isReady]);

  const changeEntityType = (next: EntityType) => {
    setEntityType(next);
    setStartRank(1);
    const isRanked = getRankingGroups(next).some(({ options }) =>
      options.some(({ value }) => value === stat)
    );
    if (!isRanked) setStat(TOTAL_LEVEL);
  };

  return (
    <>
      <div className="ic-toolbar">
        <Segmented
          label="Ranking of"
          options={ENTITY_TYPES}
          value={entityType}
          onChange={changeEntityType}
        />
        <div className="flex-[0_1_240px]">
          <label htmlFor="ranking-stat" className="ic-vh">
            Skill or boss
          </label>
          <select
            id="ranking-stat"
            value={stat}
            onChange={(event) => {
              setStat(event.target.value as LeaderboardStat);
              setStartRank(1);
            }}
            className="ic-select"
          >
            {groups.map(({ title, options }) => (
              <optgroup key={title} label={title}>
                {options.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <Select
          id="ranking-mode"
          label="Game mode"
          isLabelHidden
          options={GAME_MODES}
          value={gameMode}
          onChange={(mode) => {
            setGameMode(mode);
            setStartRank(1);
          }}
          className="flex-[0_1_200px]"
        />
        <div className="ml-auto flex items-center gap-2">
          {isAtOwnPlace && (
            <button
              type="button"
              onClick={() => setStartRank(1)}
              className="ic-btn"
            >
              Back to the top
            </button>
          )}
          {!isAtOwnPlace && ownRank && (
            <button
              type="button"
              onClick={() => setStartRank(Math.max(1, ownRank - PLACES_AHEAD))}
              className="ic-btn"
            >
              Jump to my place, #{formatNumber(ownRank)}
            </button>
          )}
        </div>
      </div>

      {error && <EmptyState title={error} isError />}
      {loading && <Skeleton label="Loading the ranking" height={600} />}
      {!loading && !error && !isReady && (
        <EmptyState title="Nobody is in this ranking yet." />
      )}
      {!loading && isReady && (
        <LeaderboardTable
          entries={entries}
          entityType={entityType}
          category={category}
          isTotalLevel={stat === TOTAL_LEVEL}
          ownName={ownName}
          ownRowRef={ownRowRef}
        />
      )}

      {isReady && !loading && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="ic-small ic-muted flex items-center gap-2">
            {lastUpdated &&
              `Loaded at ${lastUpdated.toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit",
              })}`}
            <button
              type="button"
              aria-label="Load again"
              title="Load again"
              onClick={forceRefresh}
              className="ic-iconbtn"
            >
              <TbRefresh size={18} />
            </button>
          </div>
          {hasMore && (
            <button
              type="button"
              onClick={loadMoreData}
              disabled={loadingMore}
              className="ic-btn"
            >
              {loadingMore ? "Loading" : `Show more ${NAMES[entityType]}`}
            </button>
          )}
        </div>
      )}
    </>
  );
}
