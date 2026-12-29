"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams, usePathname } from "next/navigation";


import { XP_TABLE } from "@/utils/common/constants/xpTable";
import { getLevel } from "@/utils/common/calculations/xpCalculations";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useRecentSearches } from "@/hooks/useRecentSearches";

const MAX_LEVEL = 120; // <-- use a constant instead of XP_TABLE.length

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

const capitalize = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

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
  const [isCapeCollapsed, setIsCapeCollapsed] = useState(false);
  const { searches: savedSearches, add: saveSearch } = useRecentSearches(
    "nextSkill",
    8
  );

  const {
    data: player,
    error: fetchError,
    isFetching: loading,
    refetch,
  } = usePlayerQuery(urlPlayer);

  useEffect(() => {
    if (player) saveSearch(player.username);
  }, [player, saveSearch]);

  const { skills, nextCapeLevel, missing } = useMemo(
    () => getNextSkillPlan(player?.skillExperiences ?? {}),
    [player]
  );

  let error = "";
  if (fetchError)
    error = "Could not fetch profile. Check the name and try again.";
  else if (player && skills.length === 0) error = "No skill data available.";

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

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") search(playerName);
  };

  const focusSkillName = useMemo(() => {
    const first = skills.find((s) => s.level < MAX_LEVEL);
    return first?.skill ?? null;
  }, [skills]);

  const hasSkills = useMemo(() => skills.length > 0, [skills]);

  const renderSkillIcon = (key: string, size = 20) => (
    <Image
      src={`/skills/${key}.png`}
      alt={`${key} icon`}
      width={size}
      height={size}
      className="inline-block mr-2 rounded-sm"
    />
  );

  return (
    <div className="mx-auto max-w-5xl">
      {/* Centered header + search */}
      <div className="text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-emerald-400 mb-4">
          What&apos;s My Next Skill?
        </h1>

        <div className="mx-auto max-w-xl">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <input
              type="text"
              placeholder="Enter player name..."
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyDown={handleEnter}
              className="w-[280px] px-3 py-2 rounded-md border border-emerald-700 bg-[#001f1f] text-white outline-none"
            />
            <button
              onClick={() => search(playerName)}
              disabled={loading || !playerName.trim()}
              className="px-3 py-2 rounded-md bg-emerald-600 text-white disabled:opacity-60"
            >
              {loading ? "Loading…" : "Search"}
            </button>
          </div>

          {/* Recent searches */}
          {savedSearches.length > 0 && (
            <div className="mt-3 text-sm text-gray-300">
              <span className="mr-2">Recent:</span>
              {savedSearches.map((s) => (
                <button
                  key={s}
                  className="inline-flex items-center text-xs px-2 py-1 mr-2 mb-2 rounded bg-emerald-800/50 hover:bg-emerald-700 text-white"
                  onClick={() => search(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-6 text-red-400 bg-red-900/20 border border-red-800/50 rounded px-3 py-2 text-center">
          {error}
        </div>
      )}

      {/* Cape box */}
      {hasSkills && nextCapeLevel && (
        <div className="mt-6 rounded-lg border border-emerald-800/50 bg-[#002a2a]">
          <button
            type="button"
            className="w-full flex items-center justify-between px-4 py-3 text-emerald-300 hover:text-white"
            onClick={() => setIsCapeCollapsed((collapsed) => !collapsed)}
          >
            <span>
              Completionist Cape Progress — Next: Level{" "}
              {nextCapeLevel}
            </span>
            <span
              className={`transition-transform ${
                !isCapeCollapsed ? "rotate-0" : "-rotate-90"
              }`}
            >
              ▼
            </span>
          </button>

          {!isCapeCollapsed && (
            <div className="px-4 pb-4">
              {missing.length === 0 ? (
                <p className="text-emerald-300">
                  You already meet the next cape requirement.
                </p>
              ) : (
                <>
                  <p className="text-gray-200 mb-2">
                    Missing <strong>{missing.length}</strong>{" "}
                    skill{missing.length > 1 ? "s" : ""}
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {missing.map((s) => (
                      <li
                        key={s.key}
                        className="flex items-center text-gray-100 bg-[#003333] border border-[#004444] rounded px-3 py-2"
                      >

                        {renderSkillIcon(s.key, 20)}
                        <span className="mr-2">{s.skill}</span> — Level {s.level}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Table */}
      {hasSkills && (
        <div className="mt-6 overflow-x-auto rounded-lg border border-emerald-800/40">
          <table className="w-full text-left">
            <thead className="bg-emerald-900/40 text-emerald-100">
              <tr>
                <th className="px-3 py-2">Skill</th>
                <th className="px-3 py-2">Level</th>
                <th className="px-3 py-2">XP</th>
                <th className="px-3 py-2">Progress</th>
              </tr>
            </thead>
            <tbody>
              {skills.map((s) => (
                <tr key={s.key} className="odd:bg-[#001a1a]">
                  <td className="px-3 py-2">

                    {renderSkillIcon(s.key, 22)}
                    <span className="text-white align-middle">{s.skill}</span>

                    {s.skill === focusSkillName && s.level < MAX_LEVEL && (
                      <span
                        className="
                          ml-2 inline-flex items-center gap-1
                          uppercase tracking-wide font-bold
                          text-[10px] md:text-[11px]
                          px-2.5 py-1 rounded
                          bg-amber-500 text-black
                          ring-2 ring-amber-300 shadow
                          animate-pulse
                        "
                        title="Closest to next requirement"
                      >
                        <span aria-hidden>🎯</span>
                        Focus
                      </span>
                    )}

                    {/* Maxed badge */}
                    {s.level === MAX_LEVEL && (
                      <span className="ml-2 text-[10px] px-2 py-0.5 rounded bg-emerald-700 text-white">
                        Maxed
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2">{s.level}</td>
                  <td className="px-3 py-2 font-semibold">
                    {s.level < MAX_LEVEL
                      ? `${Math.floor(s.toNext).toLocaleString()} XP left`
                      : `${Math.floor(s.xp).toLocaleString()} XP`}
                  </td>
                  <td className="px-3 py-2">
                    <div className="w-full h-5 bg-[#003333] rounded overflow-hidden border border-[#004444]">
                      <div
                        className="h-full bg-emerald-600 text-white text-xs flex items-center justify-end pr-2"
                        style={{ width: `${s.progress.toFixed(1)}%` }}
                      >
                        {s.progress.toFixed(1)}%
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!error && !hasSkills && (
        <p className="mt-6 text-gray-300 text-center">
          Search a player to show skills and cape progress.
        </p>
      )}
    </div>
  );
}
