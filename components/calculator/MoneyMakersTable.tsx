"use client";

import { Fragment, useState } from "react";
import { TbAlertTriangle, TbChevronDown } from "react-icons/tb";
import Pic from "@/components/ui/Pic";
import SortButton from "@/components/ui/SortButton";
import {
  formatAmount,
  formatGold,
  formatNumber,
} from "@/utils/calculator/format";
import type { MoneyMaker, MoneyMakerItem } from "@/utils/calculator/moneyMakers";
import { getItemImage } from "@/utils/equipmentHelper";
import { capitalize } from "@/utils/format";
import { getItem } from "@/utils/gamedata/items";
import { ResultGroup, ResultRow } from "./Results";

const HOURS_IN_DAY = 24;
const PICTURE_SIZE = 32;
/** Task, level, gold per hour, gold per day, XP and the button. */
const FIXED_COLUMNS = 6;

const SOURCES: Record<MoneyMakerItem["source"], string> = {
  market: "market",
  game: "game shop",
  gold: "",
  unknown: "no market price",
};

export type SortKey = "gold" | "xp";

interface MoneyMakersTableProps {
  rows: MoneyMaker[];
  sortBy: SortKey;
  onSort: (key: SortKey) => void;
  showDemand: boolean;
  hasPlayer: boolean;
}

export default function MoneyMakersTable({
  rows,
  sortBy,
  onSort,
  showDemand,
  hasPlayer,
}: MoneyMakersTableProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  const renderSort = (key: SortKey, label: string) => (
    <SortButton
      direction={sortBy === key ? "desc" : null}
      onClick={() => onSort(key)}
    >
      {label}
    </SortButton>
  );

  return (
    <section className="ic-panel ic-panel-table">
      <table className="ic-table ic-fit ic-pick">
        <thead>
          <tr>
            <th scope="col">Task</th>
            <th scope="col" className="r ic-hide-sm">
              Level
            </th>
            <th scope="col" className="r">
              {renderSort("gold", "Gold per hour")}
            </th>
            <th scope="col" className="r ic-hide-sm">
              Gold per day
            </th>
            <th scope="col" className="r ic-hide-sm">
              {renderSort("xp", "XP per hour")}
            </th>
            {showDemand && (
              <th scope="col" className="r ic-hide-sm">
                Sold per day
              </th>
            )}
            <th scope="col">
              <span className="ic-vh">Costs</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((method) => {
            const isOpen = method.id === openId;
            return (
              <Fragment key={method.id}>
                <TaskRow
                  method={method}
                  isOpen={isOpen}
                  showDemand={showDemand}
                  onToggle={() => setOpenId(isOpen ? null : method.id)}
                />
                {isOpen && (
                  <tr className="cursor-default">
                    <td
                      colSpan={FIXED_COLUMNS + Number(showDemand)}
                      className="whitespace-normal !bg-surface-sunken !py-5"
                    >
                      <Details method={method} hasPlayer={hasPlayer} />
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      <p className="ic-panel-foot ic-small ic-muted">
        Open a task to see its loot and materials.
        {hasPlayer &&
          " Each task uses your worn gear, or one of your saved loadouts if it earns more. For other tools, the best one for your level counts, up to Godlike."}{" "}
        Potions, the daily boost and holiday events are not counted.
        {showDemand &&
          " Sold per day is about the item that would limit you first. Large sales can lower the price."}
      </p>
    </section>
  );
}

interface TaskRowProps {
  method: MoneyMaker;
  isOpen: boolean;
  showDemand: boolean;
  onToggle: () => void;
}

function TaskRow({ method, isOpen, showDemand, onToggle }: TaskRowProps) {
  const { skill, name, level, unlocked, goldPerHour, demand, income } = method;
  const item = getItem(income[0]?.id);
  const goldColor = goldPerHour < 0 ? "text-loss" : "";

  return (
    <tr data-on={isOpen} data-locked={!unlocked} onClick={onToggle}>
      <th scope="row">
        <span className="ic-item">
          <Pic
            src={item ? getItemImage(item) : `/skills/${skill}.png`}
            size={PICTURE_SIZE}
          />
          <span className="min-w-0 whitespace-normal">
            <span className="block leading-5">{name}</span>
            <span className="ic-cap ic-muted font-normal">
              {capitalize(skill)}
              {!unlocked && ", above your level"}
              {method.hardToTrade && (
                <span className="text-event">
                  {" "}
                  <TbAlertTriangle size={14} className="inline-block" /> hard to
                  trade
                </span>
              )}
            </span>
          </span>
        </span>
      </th>
      <td className="r ic-hide-sm">
        <span className="ic-lvl">{level}</span>
      </td>
      <td className={`r ic-strong ${goldColor}`}>{formatGold(goldPerHour)}</td>
      <td className={`r ic-hide-sm ${goldColor || "ic-soft"}`}>
        {formatGold(goldPerHour * HOURS_IN_DAY)}
      </td>
      <td className="r ic-soft ic-hide-sm">{formatNumber(method.xpPerHour)}</td>
      {showDemand && (
        <td className="r ic-soft ic-hide-sm">
          {demand ? formatNumber(demand.tradedPerDay) : "None"}
        </td>
      )}
      <td className="r">
        <button
          type="button"
          aria-label={`Loot and materials of ${name}`}
          aria-expanded={isOpen}
          onClick={(event) => {
            // The whole row reacts to clicks too
            event.stopPropagation();
            onToggle();
          }}
          className="ic-iconbtn -mr-2.5"
        >
          <TbChevronDown
            size={18}
            className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>
      </td>
    </tr>
  );
}

function Details({
  method,
  hasPlayer,
}: {
  method: MoneyMaker;
  hasPlayer: boolean;
}) {
  const { income, costs, demand, successChance, secondsPerAction } = method;
  const gear = method.loadout
    ? `your loadout ${method.loadout}`
    : "your worn gear";
  return (
    <div className="ic-stack !gap-4">
      <p className="ic-only-sm ic-soft">
        Level {method.level}, {formatNumber(method.xpPerHour)} XP per hour,{" "}
        {formatGold(method.goldPerHour * HOURS_IN_DAY)} gold per day.
      </p>
      <div className="ic-two">
        <ItemList title="You get per hour" items={income} />
        <ItemList title="You use per hour" items={costs} />
      </div>
      <p className="ic-small ic-muted">
        One task takes {secondsPerAction.toFixed(1)} s
        {method.speedBoost > 0 && `, with ${method.speedBoost}% speed boosts`}
        {hasPlayer && `, in ${gear}`}.
        {successChance !== null &&
          ` Success chance ${successChance.toFixed(1)}%.`}
        {demand &&
          ` ${demand.name}: ${formatNumber(demand.tradedPerDay)} traded in 24 hours, a full day of this task needs ${formatNumber(demand.neededPerDay)}.`}
      </p>
    </div>
  );
}

function ItemList({ title, items }: { title: string; items: MoneyMakerItem[] }) {
  return (
    <ResultGroup title={title}>
      {items.length === 0 && <ResultRow label="Nothing" values={["0"]} />}
      {items.map(({ id, name, perHour, price, goldPerHour, source }) => (
        <ResultRow
          key={id}
          label={
            <>
              {formatAmount(perHour)} {name}
              {source !== "gold" && (
                <span className="ic-muted">
                  {" "}
                  × {formatAmount(price)} ({SOURCES[source]})
                </span>
              )}
            </>
          }
          values={[formatGold(goldPerHour)]}
        />
      ))}
    </ResultGroup>
  );
}
