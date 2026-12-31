"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FaCalculator,
  FaChartLine,
  FaCoins,
  FaFistRaised,
  FaPaw,
  FaSearch,
  FaTimes,
} from "react-icons/fa";

const TABS = [
  { id: "xp", href: "/calculator", label: "Skills", icon: FaChartLine },
  { id: "pets", href: "/calculator/pets", label: "Pets", icon: FaPaw },
  { id: "money", href: "/calculator/money-makers", label: "Money Makers", icon: FaCoins },
  {
    id: "combat",
    href: "/calculator/combat",
    label: "Combat",
    icon: FaFistRaised,
  },
] as const;

type CalculatorTab = (typeof TABS)[number]["id"];

const TITLES: Record<CalculatorTab, { title: string; icon: IconType }> = {
  xp: { title: "XP Calculator", icon: FaCalculator },
  pets: { title: "Pet Calculator", icon: FaPaw },
  money: { title: "Money Makers", icon: FaCoins },
  combat: { title: "Combat Calculator", icon: FaFistRaised },
};

interface CalculatorHeaderProps {
  activeTab: CalculatorTab;
  username: string;
  onUsernameChange: (username: string) => void;
  onSubmit: () => void;
  loading: boolean;
}

export default function CalculatorHeader({
  activeTab,
  username,
  onUsernameChange,
  onSubmit,
  loading,
}: CalculatorHeaderProps) {
  const { title, icon: TitleIcon } = TITLES[activeTab];
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="w-full mx-auto relative overflow-hidden rounded-2xl border-2 border-emerald-700/30 bg-gradient-to-br from-[#001515] to-[#001212] p-4 md:p-8 shadow-[0_0_40px_rgba(16,185,129,0.1)] mb-8">
      {/* Background Glow Effects */}
      <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col gap-6">
        <div className="flex items-center justify-center p-4 rounded-2xl bg-black/20 border-2 border-white/5 backdrop-blur-md">
          <h1 className="text-2xl font-bold text-emerald-400 flex items-center gap-3">
            <TitleIcon className="w-6 h-6" />
            {title}
          </h1>
        </div>

        <nav
          aria-label="Calculators"
          className="flex p-1 rounded-2xl bg-black/20 border-2 border-white/5 backdrop-blur-md"
        >
          {TABS.map(({ id, href, label, icon: Icon }) => (
            <Link
              key={id}
              href={href}
              aria-current={activeTab === id ? "page" : undefined}
              className={`flex-1 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-3 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-300 ${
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
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-4">
          {/* Search Form */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-emerald-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <form onSubmit={handleSubmit} className="relative">
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => onUsernameChange(e.target.value)}
                  placeholder="Enter player name..."
                  className="w-full pl-12 pr-32 py-3 bg-[#0a1f1f]/80 border-2 border-white/10 rounded-xl text-base text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all duration-300 backdrop-blur-xl shadow-inner"
                  disabled={loading}
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors duration-300">
                  <FaSearch className="w-5 h-5" />
                </div>

                {username && (
                  <button
                    type="button"
                    onClick={() => onUsernameChange("")}
                    className="absolute right-36 top-1/2 transform -translate-y-1/2 p-2 text-gray-500 hover:text-red-400 transition-colors"
                  >
                    <FaTimes />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={loading || !username.trim()}
                  className={`absolute right-2 top-1/2 transform -translate-y-1/2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 ${
                    loading || !username.trim()
                      ? "bg-white/5 text-gray-500 cursor-not-allowed"
                      : "bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20 hover:scale-105"
                  }`}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Load Profile"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
