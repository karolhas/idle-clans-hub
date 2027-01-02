"use client";

import { useState } from "react";
import Art from "@/components/ui/Art";
import Bar from "@/components/ui/Bar";
import { Sheen } from "@/components/ui/Effects";
import EmptyState from "@/components/ui/EmptyState";
import Pic from "@/components/ui/Pic";
import Segmented from "@/components/ui/Segmented";
import type { Upgrades } from "@/types/upgrades.types";
import { formatNumber } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";
import { getUpgradeTier } from "@/utils/player/prestige";
import { categorizeUpgrades } from "@/utils/upgrades/calculations/upgradeCategorizer";
import { MAX_TIERS } from "@/utils/upgrades/constants/upgradeTiers";
import { getImagePath } from "@/utils/upgrades/formatters/upgradeImageFormatter";
import { formatUpgradeName } from "@/utils/upgrades/formatters/upgradeNameFormatter";

type Category = keyof ReturnType<typeof categorizeUpgrades>;
type Filter = "all" | "left";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "left", label: "Not finished" },
];

const GROUPS: {
  id: Category;
  title: string;
  picture: string;
  /** Upgrades with one tier are unlocked, the others are maxed. */
  done: "maxed" | "unlocked";
  notOwned: string;
}[] = [
  {
    id: "general",
    title: "General",
    picture: PICTURES.home,
    done: "maxed",
    notOwned: "Not bought yet",
  },
  {
    id: "skilling",
    title: "Skilling",
    picture: "/skills/mining.png",
    done: "maxed",
    notOwned: "Not bought yet",
  },
  {
    id: "combat",
    title: "Combat",
    picture: PICTURES.combat,
    done: "maxed",
    notOwned: "Not bought yet",
  },
  {
    id: "pets",
    title: "Pets",
    picture: PICTURES.pets,
    done: "unlocked",
    notOwned: "Not bought yet",
  },
  {
    id: "unlockedWithItems",
    title: "Unlocked with items",
    picture: "/gameimages/society_treasury_key.png",
    done: "unlocked",
    notOwned: "Item not used yet",
  },
];

interface UpgradeStats {
  id: string;
  value: number;
  maxTier: number;
}

const isDone = ({ value, maxTier }: UpgradeStats) => value >= maxTier;

/** What is left to do goes first. */
const toStats = (upgrades: Record<string, number>): UpgradeStats[] =>
  Object.entries(upgrades)
    .map(([id, value]) => ({ id, value, maxTier: MAX_TIERS(id) }))
    .sort((a, b) => Number(isDone(a)) - Number(isDone(b)));

export default function UpgradesTab({ upgrades }: { upgrades: Upgrades }) {
  const [filter, setFilter] = useState<Filter>("all");
  const categories = categorizeUpgrades(upgrades ?? {});
  const groups = GROUPS.map((group) => ({
    ...group,
    upgrades: toStats(categories[group.id]),
  })).filter((group) => group.upgrades.length > 0);
  const all = groups.flatMap((group) => group.upgrades);
  const shownGroups =
    filter === "all"
      ? groups
      : groups.filter((group) => !group.upgrades.every(isDone));

  return (
    <>
      <div className="ic-sec !mb-0">
        <p>
          <span className="ic-figure-sm">
            {all.filter(isDone).length} of {all.length}
          </span>{" "}
          <span className="ic-soft">upgrades maxed or unlocked</span>
        </p>
        <Segmented
          label="Show"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
          className="ml-auto"
        />
      </div>

      {shownGroups.length === 0 && (
        <EmptyState picture="done" title="Every upgrade is finished." />
      )}

      {shownGroups.map(({ id, title, picture, done, notOwned, upgrades: list }) => {
        const doneCount = list.filter(isDone).length;
        const isComplete = doneCount === list.length;
        return (
          <section
            key={id}
            data-tier={getUpgradeTier(doneCount, list.length)}
            className="ic-ugroup"
          >
            <div className="ic-ughead">
              {isComplete && <Sheen />}
              <Art src={picture} size={32} />
              <h2 className="ic-h2">{title}</h2>
              <p className="ic-strong ic-t whitespace-nowrap">
                {isComplete
                  ? "Complete"
                  : `${doneCount} of ${list.length} ${done}`}
              </p>
              <Bar
                value={(doneCount / list.length) * 100}
                label={`${title}: ${doneCount} of ${list.length}`}
              />
            </div>
            <ul className="ic-ugrid">
              {list
                .filter((upgrade) => filter === "all" || !isDone(upgrade))
                .map((upgrade) => (
                  <UpgradeCard key={upgrade.id} {...upgrade} notOwned={notOwned} />
                ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}

function UpgradeCard({
  id,
  value,
  maxTier,
  notOwned,
}: UpgradeStats & { notOwned: string }) {
  const name = formatUpgradeName(id);
  const isOwned = value > 0;
  const isFinished = value >= maxTier;

  const getStatus = () => {
    if (!isOwned) return notOwned;
    if (maxTier === 1) return "Unlocked";
    const count = `${formatNumber(value)} of ${formatNumber(maxTier)}`;
    return isFinished ? `Max, ${count}` : count;
  };

  return (
    <li
      data-tier={getUpgradeTier(value, maxTier)}
      className={`ic-up ${isOwned ? "" : "ic-up-off"}`}
    >
      <Pic src={getImagePath(id)} size={40} />
      <div className="min-w-0">
        <p className="ic-strong">{name}</p>
        <p
          className={`ic-cap mt-0.5 font-medium ${isOwned ? "ic-t" : "ic-muted"}`}
        >
          {getStatus()}
        </p>
        {isOwned && !isFinished && (
          <Bar
            value={(value / maxTier) * 100}
            label={`${name}: ${value} of ${maxTier}`}
          />
        )}
      </div>
    </li>
  );
}
