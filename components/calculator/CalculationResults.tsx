"use client";

import { ReactNode } from "react";
import { useCalculator } from "./CalculatorContext";
import { calculateResults } from "@/utils/calculator/calculate";

const formatNumber = (value: number): string =>
  Math.floor(value + 1e-6)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");

// Rare drops need decimals, everything else is a whole number
const formatAmount = (value: number): string =>
  value > 0 && value < 10
    ? value.toLocaleString("en-US", { maximumFractionDigits: 2 })
    : formatNumber(value);

const formatTime = (seconds: number): string => {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${secs}s`;
  if (minutes > 0) return `${minutes}m ${secs}s`;
  return `${secs}s`;
};

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-black/20 border border-white/5 rounded-lg p-4">
      <h3 className="text-emerald-400 font-medium mb-3 text-xs uppercase tracking-wider">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Stat({
  label,
  children,
  highlight = false,
}: {
  label: string;
  children: ReactNode;
  highlight?: boolean;
}) {
  return (
    <div>
      <div className="text-xs text-gray-400">{label}</div>
      <div
        className={`text-sm font-mono font-bold mt-1 ${
          highlight ? "text-emerald-400" : "text-white"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between items-center gap-4 border-b border-white/5 last:border-0 pb-2 last:pb-0">
      <div className="text-xs text-gray-400">{label}</div>
      <div className="text-base text-white font-mono font-bold text-right">
        {children}
      </div>
    </div>
  );
}

export default function CalculationResults() {
  const { state } = useCalculator();
  const result = calculateResults(state);

  if (!result) {
    return (
      <div className="bg-black/60 border border-white/10 rounded-xl p-8 backdrop-blur-sm text-center animate-fade-in">
        <h2 className="text-lg font-bold text-teal-400 mb-2">Results</h2>
        <div className="text-gray-300">
          Select an item to view detailed calculations
        </div>
      </div>
    );
  }

  const { item, instant, sellsForGold, dailyBoost } = result;
  const isRitual = item.category === "Rituals";
  const noTimer = isRitual ? "Fight" : "Instant";

  return (
    <div className="bg-black/60 p-6 rounded-2xl border-2 border-white/10 relative backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group mb-6">
      <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors mb-6 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-teal-500"></span>
        Calculation Results
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card title="Selected Item">
          <p className="text-white text-lg font-medium mb-4">{item.name}</p>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Base XP">{item.exp}</Stat>
            <Stat label="Base Time">
              {instant ? noTimer : `${item.seconds}s`}
            </Stat>
            <Stat label="Base Gold">
              {sellsForGold ? item.goldValue : "N/A"}
            </Stat>
          </div>
          {result.successChance !== null && (
            <div className="mt-4">
              <Stat label="Success Chance (from your levels)">
                {result.successChance.toFixed(1)}%
              </Stat>
            </div>
          )}
        </Card>

        <Card title="Boosted Values">
          <div className="grid grid-cols-3 gap-x-2 gap-y-4">
            <Stat label="XP Boost" highlight>
              +{result.xpBoost.toFixed(1)}%
            </Stat>
            <Stat label="Speed" highlight>
              {instant ? "N/A" : `+${result.speedBoost.toFixed(1)}%`}
            </Stat>
            <Stat label="Gold Boost" highlight>
              {sellsForGold ? `+${result.goldBoost.toFixed(1)}%` : "N/A"}
            </Stat>
            <Stat label="XP / Action">{result.xpPerAction.toFixed(2)}</Stat>
            <Stat label="Time / Action">
              {instant ? noTimer : `${result.secondsPerAction.toFixed(2)}s`}
            </Stat>
            <Stat label="Gold / Action">
              {sellsForGold ? result.goldPerAction.toFixed(1) : "N/A"}
            </Stat>
          </div>
          {isRitual && (
            <p className="mt-3 text-xs text-gray-400">
              A ritual is a fight, so its time depends on your combat gear. XP
              counts only when you win.
            </p>
          )}
          {dailyBoost && (
            <p className="mt-3 text-xs text-gray-400">
              {result.xpPerActionBoosted.toFixed(2)} XP per action while the
              daily boost runs
            </p>
          )}
        </Card>

        {!instant && (
          <Card title="Hourly Rates">
            <div className="grid grid-cols-2 gap-4">
              <Stat label={dailyBoost ? "XP (no daily boost)" : "XP"}>
                {formatNumber(result.xpPerHour)}
              </Stat>
              {dailyBoost && (
                <>
                  <Stat label="XP (daily boost on)" highlight>
                    {formatNumber(result.xpPerHourBoosted)}
                  </Stat>
                  <Stat label="XP (24h average)" highlight>
                    {formatNumber(result.xpPerHourAverage)}
                  </Stat>
                </>
              )}
              <Stat label="Actions">{formatNumber(result.actionsPerHour)}</Stat>
              {result.itemsPerHour !== null && (
                <Stat label="Items">{formatNumber(result.itemsPerHour)}</Stat>
              )}
              {sellsForGold && (
                <Stat label="Gold">{formatNumber(result.goldPerHour)}</Stat>
              )}
            </div>
          </Card>
        )}

        <Card title="To Reach Your Target">
          <div className="space-y-3">
            <Row label="Actions">{formatNumber(result.actions)}</Row>
            {result.totalItems !== null && (
              <Row label="Items Received">
                {formatNumber(result.totalItems)}
              </Row>
            )}
            <Row label={dailyBoost ? "Time (8h boosted a day)" : "Time"}>
              {instant ? noTimer : formatTime(result.totalSeconds)}
            </Row>
            {dailyBoost && !instant && (
              <Row label="Time without Daily Boost">
                {formatTime(result.totalSecondsWithoutDaily)}
              </Row>
            )}
            {sellsForGold && (
              <Row label="Gold">{formatNumber(result.totalGold)}</Row>
            )}
          </div>
        </Card>

        {result.extras.length > 0 && (
          <Card title="Extra Gains & Savings">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-400">
                  <th scope="col" className="text-left font-normal pb-2">
                    <span className="sr-only">Gain</span>
                  </th>
                  <th scope="col" className="text-right font-normal pb-2">
                    Per hour
                  </th>
                  <th scope="col" className="text-right font-normal pb-2 pl-3">
                    To target
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.extras.map((row) => (
                  <tr key={row.label}>
                    <td className="py-1 text-xs text-gray-400">{row.label}</td>
                    <td className="py-1 text-right text-white font-mono">
                      {formatAmount(row.perHour ?? 0)}
                    </td>
                    <td className="py-1 pl-3 text-right text-white font-mono">
                      {formatAmount(row.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {result.materials.length > 0 && (
          <Card title="Materials Needed">
            <div className="space-y-3">
              {result.materials.map((row) => (
                <Row key={row.label} label={row.label}>
                  {formatNumber(Math.ceil(row.total - 1e-6))}
                </Row>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
