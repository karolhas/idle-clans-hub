"use client";

import { useCallback, useState } from "react";
import { BossWindow } from "@/components/modals/BossWindow";
import { RaidWindow } from "@/components/modals/RaidWindow";
import Bar from "@/components/ui/Bar";
import { Halo, Sheen, Sparks } from "@/components/ui/Effects";
import Pic from "@/components/ui/Pic";
import Rank from "@/components/ui/Rank";
import { formatBossName } from "@/utils/bosses/formatters/bossNameFormatter";
import { formatNumber, pluralize } from "@/utils/format";
import type { BossStats } from "@/utils/player/playerStats";
import {
  getKillTier,
  getNextKillTier,
  getRankTier,
  isGlowing,
} from "@/utils/player/prestige";

const PICTURE_SIZE = 56;

const getGoal = ({ kills, unit }: BossStats): string => {
  if (kills === 0) return "Not beaten yet";
  const next = getNextKillTier(kills);
  if (!next) return "Highest colour";
  return `${formatNumber(next.killsLeft)} ${pluralize(next.killsLeft, unit)} to ${next.tier}`;
};

interface BossCardProps {
  boss: BossStats;
  /** Place on the page, so that neighbours do not glow at the same time. */
  index: number;
  /** Clans are coloured by their place, not by kills. */
  isClan: boolean;
}

/** Kills of one boss; opens what the Hub knows about it. */
export default function BossCard({ boss, index, isClan }: BossCardProps) {
  const { id, name, image, group, kills, unit, rank } = boss;
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);

  const tier = isClan ? getRankTier(rank ?? Infinity) : getKillTier(kills);
  const picture = <Pic src={image} size={PICTURE_SIZE} />;
  const goal = getGoal(boss);

  return (
    <li data-tier={tier} className="ic-pcard ic-pcard-link">
      {isGlowing(tier) && <Sparks index={index} />}
      {tier === "red" && <Sheen index={index} />}
      <div className="ic-pcard-top items-center">
        {isGlowing(tier) ? <Halo index={index}>{picture}</Halo> : picture}
        <div>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="ic-cover ic-strong leading-5"
          >
            {name}
          </button>
          <p className="ic-pval">
            {formatNumber(kills)}{" "}
            <span className="font-sans text-sm font-medium tracking-normal">
              {pluralize(kills, unit)}
            </span>
          </p>
        </div>
        <Rank rank={rank} />
      </div>
      {!isClan && (
        <>
          <Bar value={getNextKillTier(kills)?.progress ?? 100} label={goal} />
          <p className="ic-pcard-foot ic-small ic-soft">{goal}</p>
        </>
      )}

      {isOpen && group === "raids" && (
        <RaidWindow name={formatBossName(id)} onClose={close} />
      )}
      {isOpen && group !== "raids" && (
        <BossWindow
          name={formatBossName(id)}
          subtitle={group === "clanBosses" ? "Clan boss" : "Boss"}
          onClose={close}
        />
      )}
    </li>
  );
}
