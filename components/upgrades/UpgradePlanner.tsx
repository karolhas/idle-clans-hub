"use client";

import { useState } from "react";
import { TbCheck, TbLock, TbPlus, TbX } from "react-icons/tb";
import Bar from "@/components/ui/Bar";
import FoldPanel from "@/components/ui/FoldPanel";
import PageHeader from "@/components/ui/PageHeader";
import Pic from "@/components/ui/Pic";
import Skeleton from "@/components/ui/Skeleton";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useActiveCharacter } from "@/lib/store/characters";
import { getItemImage } from "@/utils/equipmentHelper";
import { formatNumber } from "@/utils/format";
import { getItem } from "@/utils/gamedata/items";
import { getUpgradeTier } from "@/utils/player/prestige";
import type { UpgradePlan } from "@/utils/upgrades/planner";
import { getImagePath } from "@/utils/upgrades/formatters/upgradeImageFormatter";
import { formatUpgradeName } from "@/utils/upgrades/formatters/upgradeNameFormatter";
import { useUpgradePlans } from "./useUpgradePlans";

type Goal = "next" | "max";

const itemCost = (p: UpgradePlan) => p.items.reduce((t, i) => t + (i.price ?? 0), 0);

export const formatHours = (hours: number) => {
  if (hours < 1) return `${Math.max(1, Math.round(hours * 60))} min`;
  if (hours < 48) return `${Math.round(hours)} h`;
  return `${Math.round(hours / 24)} days`;
};

export default function UpgradePlanner() {
  const name = useActiveCharacter();
  const { data: player } = usePlayerQuery(name ?? undefined);
  const result = useUpgradePlans(player);
  const [picked, setPicked] = useState<Record<string, Goal>>({});
  const [gold, setGold] = useState("");

  if (!player || !result) return <Skeleton height={600} />;
  const { plans, best } = result;
  const left = plans.filter((p) => p.owned < p.max);
  const done = plans.filter((p) => p.owned >= p.max);
  const withGold = left.filter((p) => !p.items.length).sort((a, b) => a.nextCost - b.nextCost);
  const withItem = left
    .filter((p) => p.items.length)
    .sort((a, b) => Number(a.items.some((i) => i.isUntradeable)) - Number(b.items.some((i) => i.isUntradeable)) || a.nextCost + itemCost(a) - b.nextCost - itemCost(b));
  const spent = plans.reduce((t, p) => t + p.spent, 0);
  const goldLeft = plans.reduce((t, p) => t + p.maxCost, 0);
  const have = Number(gold.replace(/\D/g, ""));

  const toggle = (key: string, goal: Goal) =>
    setPicked(({ [key]: old, ...rest }) => (old === goal ? rest : { ...rest, [key]: goal }));
  const costOf = (p: UpgradePlan, goal: Goal) => (goal === "max" ? p.maxCost : p.nextCost) + itemCost(p);
  const plan = left.filter((p) => picked[p.key]);
  const total = plan.reduce((t, p) => t + costOf(p, picked[p.key]), 0);
  const missing = Math.max(0, total - have);

  return (
    <>
      <PageHeader title="Upgrade planner">
        What {player.username} can still buy from the upgrade dealership, what it
        costs and how long it takes to earn. Pick the upgrades you want and the
        Hub adds them up.
      </PageHeader>

      <section className="ic-panel ic-goal">
        <div className="ic-goal-sum">
          <h2 className="ic-h2">All upgrades</h2>
          <p className="ic-figure mt-4">{done.length} of {plans.length}</p>
          <p className="ic-small ic-soft">finished by {player.username}</p>
          <Bar className="mt-5" value={(spent / (spent + goldLeft)) * 100} label="Gold spent on upgrades" />
          <dl className="ic-facts mt-4" style={{ gap: 6 }}>
            {[["Gold spent", spent], ["Gold left to max", goldLeft]].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt>{label}</dt>
                <dd className="ic-strong">{formatNumber(value as number)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="ic-goal-list">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="ic-h2">Your plan</h2>
              <p className="ic-small ic-soft mt-1">
                {plan.length ? `${plan.length} ${plan.length === 1 ? "upgrade" : "upgrades"} picked` : "Pick a price below to add it here"}
              </p>
            </div>
            <div style={{ width: 210 }}>
              <label htmlFor="gold" className="ic-label">Gold you have</label>
              <input id="gold" className="ic-input" inputMode="numeric" placeholder="0" value={gold}
                onChange={(e) => { const n = e.target.value.replace(/\D/g, ""); setGold(n && formatNumber(Number(n))); }} />
            </div>
          </div>
          <ul className="mt-3">
            {plan.map((p) => (
              <li key={p.key} className="ic-line">
                <Pic src={getImagePath(p.key)} size={32} />
                <span className="min-w-0">
                  <span className="ic-strong block leading-5">{formatUpgradeName(p.key)}</span>
                  <span className="ic-small ic-muted">
                    {p.items.length
                      ? p.items.map((i) => i.name).join(", ") + (p.nextCost ? " and gold" : "")
                      : p.max === 1 ? "Unlock" : `Tier ${p.owned} to ${picked[p.key] === "max" ? p.max : p.owned + 1}`}
                  </span>
                </span>
                <span className="ic-strong ml-auto whitespace-nowrap">{formatNumber(costOf(p, picked[p.key]))}</span>
                <button type="button" aria-label="Remove" className="ic-muted" onClick={() => toggle(p.key, picked[p.key])}><TbX size={18} /></button>
              </li>
            ))}
          </ul>
          {plan.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-x-10 gap-y-3 border-t border-line pt-4">
              <div><p className="ic-figure-sm">{formatNumber(total)}</p><p className="ic-small ic-soft">gold in total</p></div>
              <div><p className="ic-figure-sm">{formatNumber(missing)}</p><p className="ic-small ic-soft">still to earn</p></div>
              {best && (
                <div>
                  <p className="ic-figure-sm ic-gain">{missing ? `About ${formatHours(missing / best.goldPerHour)}` : "You can buy it all"}</p>
                  <p className="ic-small ic-soft">{best.name}, {formatNumber(best.goldPerHour)} gold per hour</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="ic-panel">
        <div className="ic-panel-head"><h2 className="ic-h2">Buy with gold</h2><span className="ic-small ic-muted">Cheapest first</span></div>
        <ul>
          {withGold.map((p) => (
            <li key={p.key} data-tier={getUpgradeTier(p.owned, p.max)} className="ic-planrow">
              <Pic src={getImagePath(p.key)} size={40} />
              <div className="min-w-0">
                <p className="ic-strong">{formatUpgradeName(p.key)}</p>
                <p className="ic-small ic-soft">
                  {p.effect}{p.valueNow !== undefined && p.valueNow !== p.valueNext && p.effect.includes("%") && <span className="ic-muted">, now {p.valueNow}%</span>}
                </p>
                {p.missingLevels.length > 0 && <p className="ic-small ic-loss flex items-center gap-1"><TbLock size={14} />Needs {p.missingLevels.join(", ")}</p>}
              </div>
              <div className="ic-plantier">
                <p className="ic-small ic-t ic-strong">{p.max === 1 ? "Not bought yet" : `${p.owned} of ${p.max}`}</p>
                {p.max > 1 && <Bar value={(p.owned / p.max) * 100} label="Tier" />}
              </div>
              <div className="ic-planbuy">
                <Price label={p.max === 1 ? "Unlock" : "Next tier"} cost={p.nextCost} on={picked[p.key] === "next"} can={have >= p.nextCost} onClick={() => toggle(p.key, "next")} />
                {p.max - p.owned > 1 ? (
                  <Price label={`All ${p.max - p.owned} tiers`} cost={p.maxCost} on={picked[p.key] === "max"} can={have >= p.maxCost} onClick={() => toggle(p.key, "max")} />
                ) : <span />}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="ic-panel">
        <div className="ic-panel-head"><h2 className="ic-h2">Buy the item first</h2><span className="ic-small ic-muted">24-hour average market price</span></div>
        <ul className="ic-plangrid">
          {withItem.filter((p) => !p.items.some((i) => i.isUntradeable)).map((p) => {
            return (
              <li key={p.key} className="ic-planitem">
                <div className="flex items-start gap-3">
                  <Pic src={getImagePath(p.key)} size={40} />
                  <div className="min-w-0">
                    <p className="ic-strong leading-5">{formatUpgradeName(p.key)}</p>
                    <p className="ic-small ic-soft">{p.effect}</p>
                  </div>
                </div>
                <div className="ic-planneeds">
                  {p.items.map((i) => {
                    const item = getItem(i.id);
                    return (
                      <p key={i.id} className="ic-small flex items-center gap-2">
                        {item && <Pic src={getItemImage(item)} size={24} />}
                        <span>{i.name}</span>
                        <span className="ic-muted ml-auto whitespace-nowrap">{formatNumber(i.price ?? 0)}</span>
                      </p>
                    );
                  })}
                  {p.nextCost > 0 && (
                    <p className="ic-small flex items-center gap-2"><Pic src="/gameimages/gold.png" size={24} /><span>Gold</span><span className="ic-muted ml-auto">{formatNumber(p.nextCost)}</span></p>
                  )}
                </div>
                <Price label="Unlock" cost={p.nextCost + itemCost(p)} on={picked[p.key] === "next"} can={have >= p.nextCost + itemCost(p)} onClick={() => toggle(p.key, "next")} />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="ic-panel">
        <div className="ic-panel-head"><h2 className="ic-h2">Find the item yourself</h2><span className="ic-small ic-muted">Players cannot sell these</span></div>
        <ul className="ic-plangrid ic-plangrid-flat">
          {withItem.filter((p) => p.items.some((i) => i.isUntradeable)).map((p) => (
            <li key={p.key} className="ic-line">
              <Pic src={getImagePath(p.key)} size={40} />
              <span className="min-w-0">
                <span className="ic-strong block leading-5">{formatUpgradeName(p.key)}</span>
                <span className="ic-small ic-soft block">{p.effect}</span>
                <span className="ic-small ic-muted block">Needs {p.items.map((i) => i.name).join(" and ")}{p.nextCost > 0 && `, ${formatNumber(p.nextCost)} gold`}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <FoldPanel title="Finished" summary={`${done.length} upgrades, ${formatNumber(done.reduce((t, p) => t + p.spent, 0))} gold`}>
        <p>{done.map((p) => formatUpgradeName(p.key)).join(", ")}</p>
      </FoldPanel>
    </>
  );
}

function Price({ label, cost, on, can, onClick }: { label: string; cost: number; on: boolean; can: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} className="ic-price" onClick={onClick}>
      <span className="min-w-0">
        <span className="ic-cap ic-muted block">{label}</span>
        <span className={`ic-strong block leading-5 ${can && !on ? "ic-gain" : ""}`}>{formatNumber(cost)}</span>
      </span>
      {on ? <TbCheck size={18} /> : <TbPlus size={18} />}
    </button>
  );
}
