"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { TbUser } from "react-icons/tb";
import RecentNames from "@/components/search/RecentNames";
import Bar from "@/components/ui/Bar";
import EmptyState from "@/components/ui/EmptyState";
import Pic from "@/components/ui/Pic";
import Skeleton from "@/components/ui/Skeleton";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import { isNotFound } from "@/lib/api/http";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { MAX_LEVEL, XP_TABLE } from "@/utils/common/constants/xpTable";
import { capitalize, formatNumber, pluralize } from "@/utils/format";
import { getSkillTier } from "@/utils/player/prestige";

const PICTURE_SIZE = 32;
const MAX_RECENT = 8;

type SkillRow = {
  key: string;
  /** Display name (Capitalized) */
  skill: string;
  xp: number;
  level: number;
  toNext: number;
  progress: number; // 0..100
};

const CAPE_LEVELS = [90, 100, 110, 120];

const byXpLeft = (a: SkillRow, b: SkillRow) => a.toNext - b.toNext;

function toSkillRow([key, xp]: [string, number]): SkillRow {
  const level = getLevel(xp);
  const isMaxed = level >= MAX_LEVEL;
  const levelXp = XP_TABLE[level] ?? 0;
  const nextLevelXp = XP_TABLE[isMaxed ? MAX_LEVEL : level + 1];

  return {
    key,
    skill: capitalize(key),
    xp,
    level,
    toNext: isMaxed ? 0 : Math.max(0, nextLevelXp - xp),
    progress: isMaxed
      ? 100
      : ((xp - levelXp) / Math.max(1, nextLevelXp - levelXp)) * 100,
  };
}

export function getNextSkillPlan(skillExperiences: Record<string, number>) {
  const rows = Object.entries(skillExperiences).map(toSkillRow);
  const nextCapeLevel =
    CAPE_LEVELS.find((level) => rows.some((s) => s.level < level)) ?? null;
  const missing =
    nextCapeLevel === null
      ? []
      : rows.filter((s) => s.level < nextCapeLevel).sort(byXpLeft);

  // The recommended skill goes first. With everything maxed, sort by XP
  const focused = missing[0];
  const skills = focused
    ? [focused, ...rows.filter((s) => s !== focused)]
    : [...rows].sort((a, b) => b.xp - a.xp);

  return { skills, nextCapeLevel, missing };
}

interface Props {
  initialPlayer?: string;
}

export default function NextSkill({ initialPlayer = "" }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlPlayer = searchParams.get("player")?.trim() ?? "";

  const [playerName, setPlayerName] = useState(initialPlayer);
  const {
    searches: savedSearches,
    add: saveSearch,
    clear: clearSearches,
  } = useRecentSearches("nextSkill", MAX_RECENT);

  const {
    data: player,
    error: fetchError,
    isFetching,
    isLoading,
    refetch,
  } = usePlayerQuery(urlPlayer);

  useEffect(() => {
    if (player) saveSearch(player.username);
  }, [player, saveSearch]);

  const { skills, nextCapeLevel, missing } = useMemo(
    () => getNextSkillPlan(player?.skillExperiences ?? {}),
    [player]
  );

  // The player in the URL decides what is loaded
  const search = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setPlayerName(trimmed);

    if (trimmed === urlPlayer) {
      refetch();
      return;
    }
    const params = new URLSearchParams(searchParams.toString());
    params.set("player", trimmed);
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
  };

  // The first skill is the recommended one, until everything is maxed
  const focusKey = missing[0]?.key;

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          search(playerName);
        }}
        className="ic-toolbar"
      >
        <div className="ic-search max-w-[420px] flex-[1_1_240px]">
          <TbUser size={20} />
          <input
            type="text"
            aria-label="Player name"
            placeholder="Player name"
            autoComplete="off"
            value={playerName}
            onChange={(event) => setPlayerName(event.target.value)}
            className="ic-input"
          />
        </div>
        <button
          type="submit"
          disabled={isFetching || !playerName.trim()}
          className="ic-btn ic-btn-primary"
        >
          {isFetching ? "Loading" : "Show"}
        </button>
      </form>
      <RecentNames
        title="Recent players"
        names={savedSearches}
        onPick={search}
        onClear={clearSearches}
      />

      {isLoading && <Skeleton label="Loading the profile" height={320} />}
      {fetchError && (
        <EmptyState
          picture={isNotFound(fetchError) ? "name" : "offline"}
          title="The profile did not load."
          isError
        >
          Check the name and try again.
        </EmptyState>
      )}
      {player && skills.length === 0 && (
        <EmptyState title="This profile has no skills yet." />
      )}

      {nextCapeLevel && (
        <section className="ic-panel">
          <h2 className="ic-h2">
            Completionist cape: level {nextCapeLevel} in every skill
          </h2>
          <p className="ic-soft mb-3">
            {missing.length} {pluralize(missing.length, "skill")} to go
          </p>
          <ul className="flex flex-wrap gap-2">
            {missing.map(({ key, skill, level }) => (
              <li key={key} className="ic-tag !h-9">
                <Pic src={`/skills/${key}.png`} size={20} />
                {skill} {level}
              </li>
            ))}
          </ul>
        </section>
      )}

      {skills.length > 0 && (
        <section className="ic-panel ic-panel-table">
          <table className="ic-table ic-fit">
            <thead>
              <tr>
                <th scope="col">Skill</th>
                <th scope="col" className="r">
                  Level
                </th>
                <th scope="col" className="r">
                  XP
                </th>
                <th scope="col" className="ic-hide-sm">
                  Next level
                </th>
              </tr>
            </thead>
            <tbody>
              {skills.map(({ key, skill, level, xp, toNext, progress }) => (
                <tr key={key} data-tier={getSkillTier(level, xp)}>
                  <th scope="row">
                    <span className="ic-item">
                      <Pic src={`/skills/${key}.png`} size={PICTURE_SIZE} />
                      {skill}
                      {key === focusKey && (
                        <span className="ic-tag ic-tag-accent">Next</span>
                      )}
                    </span>
                  </th>
                  <td className="r ic-t ic-strong">{level}</td>
                  <td className="r">
                    {level < MAX_LEVEL
                      ? `${formatNumber(toNext)} left`
                      : formatNumber(xp)}
                  </td>
                  <td className="ic-hide-sm w-[36%]">
                    <Bar
                      value={progress}
                      label={`${progress.toFixed(1)}% of this level`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
