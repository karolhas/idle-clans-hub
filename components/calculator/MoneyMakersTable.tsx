"use client";

import { Fragment, useState } from "react";
import Image from "next/image";
import { FaChevronDown, FaExclamationTriangle } from "react-icons/fa";
import type { MoneyMaker, MoneyMakerItem } from "@/utils/calculator/moneyMakers";
import {
  formatAmount,
  formatGold,
  formatNumber,
} from "@/utils/calculator/format";

const SOURCES: Record<MoneyMakerItem["source"], string> = {
  market: "market",
  game: "game shop",
  gold: "",
  unknown: "no market price",
};

function ItemList({ title, items }: { title: string; items: MoneyMakerItem[] }) {
  return (
    <div>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
        {title}
      </h3>
      {items.length === 0 && <p className="text-sm text-gray-500">Nothing</p>}
      <ul className="space-y-1.5 text-sm">
        {items.map(({ id, name, perHour, price, goldPerHour, source }) => (
          <li key={id} className="flex justify-between gap-4 whitespace-normal">
            <span className="text-gray-300">
              {formatAmount(perHour)} {name}
              {source !== "gold" && (
                <span className="text-gray-500">
                  {" "}
                  × {formatAmount(price)} ({SOURCES[source]})
                </span>
              )}
            </span>
            <span className="font-mono text-gray-300 whitespace-nowrap">
              {formatGold(goldPerHour)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Details({ method }: { method: MoneyMaker }) {
  const { income, costs, demand, successChance, secondsPerAction } = method;
  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ItemList title="You get per hour" items={income} />
        <ItemList title="You use per hour" items={costs} />
      </div>
      <p className="text-xs text-gray-500 whitespace-normal">
        One task takes {secondsPerAction.toFixed(1)}s.
        {successChance !== null &&
          ` Success chance ${successChance.toFixed(1)}%.`}
        {demand &&
          ` ${demand.name}: ${formatNumber(demand.tradedPerDay)} traded in 24h, a full day of this task needs ${formatNumber(demand.neededPerDay)}.`}
      </p>
    </div>
  );
}

interface MoneyMakersTableProps {
  rows: MoneyMaker[];
  showDemand: boolean;
}

export default function MoneyMakersTable({
  rows,
  showDemand,
}: MoneyMakersTableProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const headers = [
    "Task",
    "Level",
    "Gold/h",
    "Gold/24h",
    "XP/h",
    ...(showDemand ? ["Traded/24h"] : []),
  ];

  return (
    <>
      <div className="overflow-x-auto custom-scrollbar">
        <table className="min-w-full whitespace-nowrap text-sm">
          <thead className="bg-black">
            <tr>
              {headers.map((header, index) => (
                <th
                  key={header}
                  scope="col"
                  className={`px-3 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wider ${
                    index === 0 ? "text-left" : "text-right"
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 text-right text-gray-300 font-mono">
            {rows.map((method) => {
              const { id, skill, name, demand, goldPerHour, unlocked } = method;
              const isOpen = id === openId;
              const goldColor =
                goldPerHour < 0 ? "text-red-400" : "text-emerald-400";
              return (
                <Fragment key={id}>
                  <tr
                    onClick={() => setOpenId(isOpen ? null : id)}
                    className={`cursor-pointer transition-colors hover:bg-white/5 ${
                      isOpen ? "bg-emerald-500/10" : ""
                    } ${unlocked ? "" : "opacity-50"}`}
                  >
                    <td className="px-3 py-3 text-left font-sans font-medium">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        className="flex items-center gap-3"
                      >
                        <FaChevronDown
                          className={`w-3 h-3 shrink-0 text-gray-500 transition-transform ${
                            isOpen ? "" : "-rotate-90"
                          }`}
                        />
                        <Image
                          src={`/skills/${skill}.png`}
                          alt={skill}
                          width={24}
                          height={24}
                          className="shrink-0 object-contain"
                        />
                        {name}
                        {method.hardToTrade && (
                          <FaExclamationTriangle
                            title="Hard to trade"
                            className="w-3 h-3 text-amber-400"
                          />
                        )}
                      </button>
                    </td>
                    <td
                      className={`px-3 py-3 ${unlocked ? "" : "text-red-400"}`}
                    >
                      {method.level}
                    </td>
                    <td className={`px-3 py-3 font-bold ${goldColor}`}>
                      {formatGold(goldPerHour)}
                    </td>
                    <td className={`px-3 py-3 ${goldColor}`}>
                      {formatGold(goldPerHour * 24)}
                    </td>
                    <td className="px-3 py-3">
                      {formatNumber(method.xpPerHour)}
                    </td>
                    {showDemand && (
                      <td className="px-3 py-3 text-gray-400">
                        {demand ? formatNumber(demand.tradedPerDay) : "-"}
                      </td>
                    )}
                  </tr>
                  {isOpen && (
                    <tr className="bg-black/40">
                      <td colSpan={headers.length} className="p-4 font-sans">
                        <Details method={method} />
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-gray-500">
        Select a task to see its loot and materials. Tools are assumed from your
        level. Potions, gloves, the daily boost, and holiday events are not
        counted.
        {showDemand &&
          " Traded/24h is for the item that would limit you first. Large sales can lower the price."}
      </p>
    </>
  );
}
