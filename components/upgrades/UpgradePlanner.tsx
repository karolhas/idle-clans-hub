"use client";

import { useMemo } from "react";
import FoldPanel from "@/components/ui/FoldPanel";
import Notice from "@/components/ui/Notice";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import Skeleton from "@/components/ui/Skeleton";
import {
  useLatestPricesQuery,
  useMarketSummaryQuery,
} from "@/hooks/queries/useMarketPricesQuery";
import { useMyLoadouts } from "@/hooks/useMyLoadouts";
import { saveUpgradePlan, useUpgradePlan } from "@/lib/store/upgradePlans";
import type { Player } from "@/types/player.types";
import { getBestMoneyMakers } from "@/utils/calculator/moneyMakers";
import { formatNumber, pluralize } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";
import { toLeaderboardMode } from "@/utils/player/leaderboardMode";
import { getImagePath } from "@/utils/upgrades/formatters/upgradeImageFormatter";
import { formatUpgradeName } from "@/utils/upgrades/formatters/upgradeNameFormatter";
import {
  getUpgradePlans,
  groupUpgradePlans,
  keepValidSteps,
  type PlanStep,
} from "@/utils/upgrades/planner";
import { GoldUpgradeRow, MarketUpgradeCard } from "./UpgradeOffers";
import UpgradeSummary from "./UpgradeSummary";

export default function UpgradePlanner({ player }: { player: Player }) {
  const usesMarket = toLeaderboardMode(player.gameMode) === "default";
  const { data: prices, error: pricesError } = useLatestPricesQuery(usesMarket);
  const { data: summary, error: summaryError } =
    useMarketSummaryQuery(usesMarket);
  const loadouts = useMyLoadouts(player.username);
  const { gold, picked: savedPicks } = useUpgradePlan(player.username);

  const plans = useMemo(() => getUpgradePlans(player, prices), [player, prices]);
  const groups = useMemo(() => groupUpgradePlans(plans), [plans]);
  const picked = useMemo(
    () => keepValidSteps(savedPicks, plans),
    [savedPicks, plans]
  );
  // Without volumes the best task could be one that nobody buys from
  const bestTask = useMemo(
    () =>
      !usesMarket || (prices && summary)
        ? getBestMoneyMakers({
            player,
            mode: usesMarket ? "market" : "ironman",
            prices: prices ?? [],
            summary,
            loadouts,
          })[0]
        : undefined,
    [player, usesMarket, prices, summary, loadouts]
  );

  if (usesMarket && !prices && !pricesError) {
    return <Skeleton label="Loading item prices" height={480} />;
  }

  const toggle = (key: string, step: PlanStep) => {
    const { [key]: previous, ...rest } = picked;
    saveUpgradePlan(player.username, {
      picked: previous === step ? rest : { ...rest, [key]: step },
    });
  };
  const offer = { gold, picked, onPick: toggle };
  const finishedGold = groups.finished.reduce((sum, { spent }) => sum + spent, 0);

  return (
    <>
      {pricesError && (
        <Notice isError>
          Market prices did not load, so upgrades that need an item have no
          price.
        </Notice>
      )}
      {!pricesError && summaryError && (
        <Notice>
          Trade volumes did not load, so the time to earn the gold is missing.
        </Notice>
      )}

      <UpgradeSummary
        username={player.username}
        plans={plans}
        picked={picked}
        gold={gold}
        onGoldChange={(value) => saveUpgradePlan(player.username, { gold: value })}
        onRemove={(key) => toggle(key, picked[key])}
        bestTask={bestTask}
      />

      {groups.gold.length > 0 && (
        <Panel
          title="Buy with gold"
          picture={PICTURES.gold}
          action={<span className="ic-small ic-muted">Cheapest first</span>}
        >
          <ul>
            {groups.gold.map((plan) => (
              <GoldUpgradeRow key={plan.key} plan={plan} {...offer} />
            ))}
          </ul>
        </Panel>
      )}

      {groups.market.length > 0 && (
        <Panel
          title="Buy the item first"
          picture={PICTURES.deals}
          action={
            <span className="ic-small ic-muted">
              24-hour average price, or the lowest offer
            </span>
          }
        >
          <ul className="ic-plangrid">
            {groups.market.map((plan) => (
              <MarketUpgradeCard key={plan.key} plan={plan} {...offer} />
            ))}
          </ul>
        </Panel>
      )}

      {groups.find.length > 0 && (
        <Panel
          title="Find the item yourself"
          picture={PICTURES.items}
          action={
            <span className="ic-small ic-muted">
              {usesMarket ? "Not on the market" : "Ironmen cannot buy items"}
            </span>
          }
        >
          <ul className="ic-plangrid ic-plangrid-flat">
            {groups.find.map(({ key, effect, items, nextCost }) => (
              <li key={key} className="ic-line">
                <Pic src={getImagePath(key)} size={40} />
                <div className="min-w-0">
                  <p className="ic-strong leading-5">{formatUpgradeName(key)}</p>
                  <p className="ic-small ic-soft">{effect}</p>
                  <p className="ic-small ic-muted">
                    Needs {items.map(({ item }) => item.name).join(" and ")}
                    {nextCost > 0 && ` and ${formatNumber(nextCost)} gold`}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {groups.finished.length > 0 && (
        <FoldPanel
          title="Finished"
          summary={`${groups.finished.length} ${pluralize(groups.finished.length, "upgrade")}, ${formatNumber(finishedGold)} gold`}
        >
          <ul className="ic-plangrid ic-plangrid-flat">
            {groups.finished.map(({ key, spent }) => (
              <li key={key} className="ic-line">
                <Pic src={getImagePath(key)} size={32} />
                <span className="min-w-0">{formatUpgradeName(key)}</span>
                {spent > 0 && (
                  <span className="ic-muted ml-auto">{formatNumber(spent)}</span>
                )}
              </li>
            ))}
          </ul>
        </FoldPanel>
      )}
    </>
  );
}
