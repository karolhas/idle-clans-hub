"use client";

import { useMemo } from "react";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import Skeleton from "@/components/ui/Skeleton";
import {
  useLatestPricesQuery,
  useMarketSummaryQuery,
} from "@/hooks/queries/useMarketPricesQuery";
import { useMyLoadouts } from "@/hooks/useMyLoadouts";
import type { Player } from "@/types/player.types";
import {
  getMoneyMakers,
  isWorthDoing,
  keepBestPerSkill,
} from "@/utils/calculator/moneyMakers";
import { getItemImage } from "@/utils/equipmentHelper";
import { capitalize, formatNumber } from "@/utils/format";
import { getItem } from "@/utils/gamedata/items";
import { toLeaderboardMode } from "@/utils/player/leaderboardMode";
import PanelLink from "./PanelLink";

const ROWS = 5;

/** Tasks with the most gold per hour that the player can do now. */
export default function BestGold({ player }: { player?: Player }) {
  const usesMarket = toLeaderboardMode(player?.gameMode) === "default";
  const { data: prices, error: pricesError } = useLatestPricesQuery(usesMarket);
  const { data: summary, error: summaryError } =
    useMarketSummaryQuery(usesMarket);
  const loadouts = useMyLoadouts(player?.username);
  const error = pricesError ?? summaryError;
  const isReady = !usesMarket || Boolean(prices && summary);

  const tasks = useMemo(() => {
    if (!isReady) return [];
    const sorted = getMoneyMakers({
      player,
      mode: usesMarket ? "market" : "ironman",
      prices: prices ?? [],
      summary,
      loadouts,
      capes: false,
      outfits: false,
    })
      .filter(
        (task) => task.unlocked && task.goldPerHour > 0 && isWorthDoing(task, usesMarket)
      )
      .sort((a, b) => b.goldPerHour - a.goldPerHour);
    return keepBestPerSkill(sorted).slice(0, ROWS);
  }, [player, usesMarket, prices, summary, loadouts, isReady]);

  return (
    <Panel
      title="Best gold right now"
      action={
        <PanelLink href="/calculator/money-makers">All money makers</PanelLink>
      }
    >
      {error && <p className="ic-loss">{error.message}</p>}
      {!error && !isReady && (
        <Skeleton label="Loading money makers" height={320} />
      )}
      {tasks.length > 0 && (
        <table className="ic-table ic-flush">
          <thead>
            <tr>
              <th scope="col">Task</th>
              <th scope="col" className="r">
                Level
              </th>
              <th scope="col" className="r">
                Gold per hour
              </th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(({ id, name, skill, level, goldPerHour, income }) => {
              const item = getItem(income[0].id);
              return (
                <tr key={id}>
                  <th scope="row">
                    <span className="ic-item">
                      {item && <Pic src={getItemImage(item)} size={32} />}
                      <span className="min-w-0">
                        <span className="block leading-5">{name}</span>
                        <span className="ic-cap ic-muted font-normal">
                          {capitalize(skill)}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className="r">{level}</td>
                  <td className="r ic-strong">{formatNumber(goldPerHour)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Panel>
  );
}
