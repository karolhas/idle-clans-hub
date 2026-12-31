"use client";

import { useState } from "react";
import {
  FaChartLine,
  FaCoins,
  FaFire,
  FaSearch,
  FaShoppingCart,
  FaStore,
  FaSync,
  FaTags,
} from "react-icons/fa";
import { useMarketPricesQuery } from "@/hooks/queries/useMarketPricesQuery";
import ProfitableItemsTable from "@/components/market/ProfitableItemsTable";
import RitualBuyTable from "@/components/market/RitualBuyTable";
import RitualSacrificeTable from "@/components/market/RitualSacrificeTable";
import UnderpricedItemsTable from "@/components/market/UnderpricedItemsTable";
import Link from "next/link";

const TABS = [
  { id: "trading", label: "Trading", icon: FaCoins },
  { id: "ritual", label: "Ritual Power", icon: FaFire },
] as const;

type MarketTab = (typeof TABS)[number]["id"];

export default function MarketPage() {
  const [activeTab, setActiveTab] = useState<MarketTab>("trading");

  // Modifiers: Clan +10% ON by default, Potion +5% OFF by default
  const [isClanBonusActive, setIsClanBonusActive] = useState(true);
  const [isPotionBonusActive, setIsPotionBonusActive] = useState(false);
  const [useAutoPotionCost, setUseAutoPotionCost] = useState(true);
  const [manualPotionCost, setManualPotionCost] = useState<string>("");

  const {
    loading,
    error,
    profitable,
    underpriced,
    ritualBuys,
    ritualSacrifices,
    refresh,
    autoPotionCost,
  } = useMarketPricesQuery(isClanBonusActive, isPotionBonusActive);

  const potionCost = useAutoPotionCost
    ? autoPotionCost || 0
    : Number.parseInt(manualPotionCost || "0", 10) || 0;

  return (
    <main className="min-h-screen bg-[#031111] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Card */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-emerald-700/30 bg-gradient-to-br from-[#001515] to-[#001212] p-6 md:p-8 shadow-[0_0_40px_rgba(16,185,129,0.1)] mb-8">
          {/* Background Glow Effects */}
          <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 flex items-center gap-3">
                  <FaStore className="text-emerald-400" />
                  Market Analytics
                </h1>
                <p className="text-gray-400 mt-2 max-w-2xl">
                  Real-time market data analysis. Find profitable flips and
                  undervalued items. Daily Average uses 24h mean from the API.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/items"
                  className="px-6 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 bg-white/5 border border-white/10 text-gray-200 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <FaSearch />
                  All Item Prices
                </Link>
                <button
                  className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center gap-2 shadow-lg ${
                    loading
                      ? "bg-white/5 text-gray-500 cursor-not-allowed"
                      : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-900/20 hover:scale-105"
                  }`}
                  onClick={refresh}
                  disabled={loading}
                >
                  <FaSync className={loading ? "animate-spin" : ""} />
                  {loading ? "Refreshing..." : "Refresh Data"}
                </button>
              </div>
            </div>

            {/* Controls Section */}
            <div className="mt-8 pt-6 border-t border-white/5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-colors cursor-pointer group">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={isClanBonusActive}
                    onChange={(e) => setIsClanBonusActive(e.target.checked)}
                  />
                  <div className="w-10 h-6 bg-gray-700 rounded-full peer-checked:bg-emerald-500 transition-colors"></div>
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
                </div>
                <span className="text-gray-300 font-medium group-hover:text-emerald-300 transition-colors">
                  Clan +10%
                </span>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:border-emerald-500/30 transition-colors cursor-pointer group">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    checked={isPotionBonusActive}
                    onChange={(e) => setIsPotionBonusActive(e.target.checked)}
                  />
                  <div className="w-10 h-6 bg-gray-700 rounded-full peer-checked:bg-emerald-500 transition-colors"></div>
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-4"></div>
                </div>
                <span className="text-gray-300 font-medium group-hover:text-emerald-300 transition-colors">
                  Potion +5%
                </span>
              </label>

              {isPotionBonusActive && (
                <div className="col-span-1 md:col-span-2 lg:col-span-2 flex flex-wrap items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/10">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useAutoPotionCost}
                      onChange={(e) => setUseAutoPotionCost(e.target.checked)}
                      className="rounded border-gray-600 text-emerald-500 focus:ring-emerald-500 bg-gray-700"
                    />
                    <span className="text-sm text-gray-300">Auto cost</span>
                  </label>

                  {!useAutoPotionCost ? (
                    <input
                      type="number"
                      min={0}
                      step={1}
                      placeholder="Cost"
                      value={manualPotionCost}
                      onChange={(e) => setManualPotionCost(e.target.value)}
                      className="w-32 px-3 py-1 bg-[#0a1f1f] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-emerald-500/50"
                    />
                  ) : (
                    <span className="text-sm text-emerald-400 font-mono bg-emerald-500/10 px-2 py-1 rounded">
                      {autoPotionCost ? autoPotionCost.toLocaleString() : "—"}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-xl mb-8 backdrop-blur-sm">
            {error}
          </div>
        )}

        {/* About section */}
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#001a1a] to-[#001212] p-6 mb-8">
          <h2 className="text-base font-semibold text-emerald-400 mb-2">
            About Market Analytics
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            Market Analytics pulls real-time price data from the Idle Clans
            market API and surfaces two key opportunities: items you can buy
            from players and sell to the game for more, and items listed below
            their typical market value. Profit is the game&apos;s price,
            including your clan and potion bonus, minus the lowest price on the
            market. Underpriced items are compared with the 24-hour average. The
            Ritual Power tab shows the cheapest items to sacrifice for
            Invocation. Use
            the toggles above to match your in-game setup. For the price history,
            offers and recipes of one item, open its page from the{" "}
            <Link
              href="/items"
              className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
            >
              item list
            </Link>
            . For a full walkthrough of this tool, read our{" "}
            <Link
              href="/guides/how-to-use-market-analytics"
              className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2"
            >
              Market Analytics guide
            </Link>
            .
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Market views"
          className="flex p-1 mb-8 rounded-2xl bg-black/20 border-2 border-white/5 backdrop-blur-md"
        >
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-semibold transition-all duration-300 ${
                activeTab === id
                  ? "bg-emerald-600/90 text-white shadow-[0_0_20px_rgba(16,185,129,0.2)] border border-emerald-500/50"
                  : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <Icon
                className={`w-4 h-4 ${
                  activeTab === id ? "text-emerald-200" : "text-gray-500"
                }`}
              />
              {label}
            </button>
          ))}
        </div>

        {activeTab === "trading" ? (
          <div className="flex flex-col gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xl font-bold text-emerald-400 mb-4">
                <FaTags />
                <h2>Profitable Items</h2>
              </div>
              <ProfitableItemsTable
                items={profitable}
                potionEnabled={isPotionBonusActive}
                potionCost={potionCost}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xl font-bold text-emerald-400 mb-4">
                <FaChartLine />
                <h2>Underpriced Items</h2>
              </div>
              <UnderpricedItemsTable items={underpriced} />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xl font-bold text-emerald-400 mb-4">
                <FaShoppingCart />
                <h2>Cheapest Ritual Power</h2>
              </div>
              <RitualBuyTable items={ritualBuys} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xl font-bold text-emerald-400 mb-4">
                <FaFire />
                <h2>Best Items to Sacrifice</h2>
              </div>
              <RitualSacrificeTable items={ritualSacrifices} />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
