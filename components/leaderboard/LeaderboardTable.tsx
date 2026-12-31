import Link from "next/link";
import type { Ref } from "react";
import type {
  EntityType,
  LeaderboardCategory,
  LeaderboardEntry,
} from "@/types/leaderboard.types";
import { formatNumber } from "@/utils/format";
import { formatProfileDate } from "@/utils/player/profileDetails";
import { ticksToDate } from "@/utils/rankings";
import { getSearchPath } from "@/utils/search/searchPath";

const MEDALS = 3;

const ENTITY_NAMES: Record<EntityType, string> = {
  player: "Player",
  clan: "Clan",
  // Pets are listed under the name of their owner
  pet: "Pet of",
};

const OWN_LABELS: Record<EntityType, string> = {
  player: "your character",
  clan: "your clan",
  pet: "your pets",
};

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  entityType: EntityType;
  category: LeaderboardCategory;
  isTotalLevel: boolean;
  /** Name of the player's own character or clan. */
  ownName?: string;
  ownRowRef?: Ref<HTMLTableRowElement>;
}

export default function LeaderboardTable({
  entries,
  entityType,
  category,
  isTotalLevel,
  ownName,
  ownRowRef,
}: LeaderboardTableProps) {
  const isSkill = category === "skills";
  // Only skills at 500M XP have the day when they got there
  const hasDates =
    isSkill &&
    !isTotalLevel &&
    entries.some(({ expCapDate }) => (expCapDate ?? 0) > 0);

  return (
    <section className="ic-panel ic-panel-table">
      <table className="ic-table ic-fit">
        <thead>
          <tr>
            <th scope="col" className="w-16 sm:w-[92px]">
              Place
            </th>
            <th scope="col">{ENTITY_NAMES[entityType]}</th>
            {isSkill && (
              <th scope="col" className="r ic-hide-sm">
                {isTotalLevel ? "Total level" : "Level"}
              </th>
            )}
            <th scope="col" className="r">
              {isSkill ? "XP" : "Score"}
            </th>
            {hasDates && (
              <th scope="col" className="r ic-hide-sm">
                Reached 500M XP
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {entries.map(({ rank, name, level, exp, expCapDate }) => {
            const isOwn = name === ownName;
            return (
              <tr
                key={rank}
                ref={isOwn ? ownRowRef : undefined}
                className={isOwn ? "me" : ""}
              >
                <td>
                  {rank <= MEDALS ? (
                    <span className={`ic-lvl ic-place-${rank}`}>{rank}</span>
                  ) : (
                    <span className="ic-num ic-soft pl-1">
                      {formatNumber(rank)}
                    </span>
                  )}
                </td>
                <th scope="row">
                  <Link
                    href={getSearchPath(
                      entityType === "clan" ? "clan" : "player",
                      name
                    )}
                    // Loading all the listed profiles in advance is a waste
                    prefetch={false}
                    className="hover:text-accent-text"
                  >
                    {name}
                  </Link>{" "}
                  {isOwn && (
                    <span className="ic-small ic-soft font-normal">
                      {OWN_LABELS[entityType]}
                    </span>
                  )}
                  {/* A phone has no room for the level column */}
                  {isSkill && (
                    <span className="ic-only-sm ic-cap ic-muted block font-normal">
                      Level {formatNumber(level)}
                    </span>
                  )}
                </th>
                {isSkill && (
                  <td className="r ic-soft ic-hide-sm">{formatNumber(level)}</td>
                )}
                <td className="r ic-strong">{formatNumber(exp)}</td>
                {hasDates && (
                  <td className="r ic-soft ic-hide-sm">
                    {formatProfileDate(ticksToDate(expCapDate)?.toISOString())}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
