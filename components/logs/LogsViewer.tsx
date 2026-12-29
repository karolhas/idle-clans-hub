"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { fetchClanLogs, fetchPlayerProfile } from "@/lib/api/apiService";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import type { ClanLog } from "@/types/clan.types";
import {
  FaUser,
  FaShieldAlt,
  FaSearch,
  FaTimes,
  FaHistory,
  FaChevronDown,
  FaChevronUp,
  FaTrash,
} from "react-icons/fa";

type Mode = "clan" | "player";

interface Props {
  initialMode?: Mode;
  initialQuery?: string;
  autoSearch?: boolean;
}

const MAX_LOGS = 500;

export default function LogsViewer({
  initialMode = "player",
  initialQuery = "",
  autoSearch = false,
}: Props) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [query, setQuery] = useState(initialQuery);
  const [logs, setLogs] = useState<ClanLog[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const playerSearches = useRecentSearches("logsPlayer");
  const clanSearches = useRecentSearches("logsClan");
  const recentSearches = mode === "player" ? playerSearches : clanSearches;
  const [isHistoryVisible, setIsHistoryVisible] = useState(false);

  // URL & routing hooks
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const updateUrl = (nextQ: string, nextMode: Mode) => {
    const params = new URLSearchParams(Array.from(searchParams.entries()));
    if (nextQ) params.set("q", nextQ);
    else params.delete("q");
    params.set("mode", nextMode);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const loadLogs = async (name: string, logsMode: Mode) => {
    setLoading(true);
    setError("");
    setLogs([]);

    try {
      let clanName = name;
      if (logsMode === "player") {
        const { guildName } = await fetchPlayerProfile(name);
        if (!guildName) {
          setError("Player is not in a clan.");
          return;
        }
        clanName = guildName;
      }

      const rows = await fetchClanLogs(
        clanName,
        MAX_LOGS,
        logsMode === "player" ? name : undefined
      );
      setLogs(
        rows.sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp))
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch logs.");
    } finally {
      setLoading(false);
    }
  };

  const search = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    updateUrl(trimmed, mode);
    recentSearches.add(trimmed);
    loadLogs(trimmed, mode);
  };

  useEffect(() => {
    if (autoSearch && initialQuery) {
      search(initialQuery);
    }
  }, []);

  // keep state in sync with URL (back/forward/share)
  useEffect(() => {
    const urlQ = searchParams.get("q") ?? "";
    const urlMode = (
      searchParams.get("mode") === "clan" ? "clan" : "player"
    ) as Mode;

    if (urlQ === query && urlMode === mode) return;

    setMode(urlMode);
    setQuery(urlQ);
    setLogs([]);
    setSearchTerm("");
    setError("");

    if (autoSearch && urlQ) {
      loadLogs(urlQ, urlMode);
    }
  }, [searchParams]);

  const filteredLogs = useMemo(() => {
    const term = searchTerm.toLowerCase();
    return logs.filter((log) => {
      const msg = (log.message ?? "").toLowerCase();
      const mem = (log.memberUsername ?? "").toLowerCase();
      const cln = (log.clanName ?? "").toLowerCase();
      return (
        msg.includes(term) ||
        mem.includes(term) ||
        (mode === "player" ? cln.includes(term) : false)
      );
    });
  }, [logs, searchTerm, mode]);

  return (
    <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-700/30 bg-gradient-to-br from-[#001515] to-[#001212] p-4 md:p-8 shadow-[0_0_40px_rgba(16,185,129,0.1)]">
        {/* Background Glow Effects */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 mb-2 drop-shadow-sm">
              Logs Viewer
            </h1>
            <p className="text-gray-400 text-sm md:text-base">
              Track player and clan activities in real-time
            </p>
          </div>

          {/* Toggle */}
          <div className="flex justify-center mb-8">
            <div className="bg-white/5 p-1.5 rounded-xl inline-flex border border-white/10 backdrop-blur-md shadow-inner">
              <button
                type="button"
                onClick={() => {
                  setMode("player");
                  setLogs([]);
                  setSearchTerm("");
                  setError("");
                  updateUrl(query, "player");
                }}
                className={`px-6 py-2.5 rounded-lg font-medium text-sm transition-all duration-300 flex items-center gap-2 ${
                  mode === "player"
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/50"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <FaUser
                  className={`w-4 h-4 ${
                    mode === "player" ? "text-emerald-200" : "text-gray-500"
                  }`}
                />
                Player Logs
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("clan");
                  setLogs([]);
                  setSearchTerm("");
                  setError("");
                  updateUrl(query, "clan");
                }}
                className={`px-6 py-2.5 rounded-lg font-medium text-sm transition-all duration-300 flex items-center gap-2 ${
                  mode === "clan"
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/50"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <FaShieldAlt
                  className={`w-4 h-4 ${
                    mode === "clan" ? "text-emerald-200" : "text-gray-500"
                  }`}
                />
                Clan Logs
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="flex flex-col items-center justify-center mb-6">
            <div className="flex flex-col md:flex-row gap-3 items-center justify-center w-full">
              <div className="relative group w-full max-w-2xl">
                {/* Glow effect */}
                <div className="absolute -inset-1 bg-emerald-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative">
                  <input
                    type="text"
                    placeholder={
                      mode === "player"
                        ? "Enter player name..."
                        : "Enter clan name..."
                    }
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && search(query)}
                    className="w-full pl-12 pr-32 py-3 bg-white/5 border-2 border-white/10 rounded-xl text-base text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all duration-300 backdrop-blur-xl shadow-inner"
                    disabled={loading}
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 group-focus-within:text-emerald-400 transition-colors duration-300">
                    <FaSearch className="w-5 h-5" />
                  </div>

                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="absolute right-28 top-1/2 transform -translate-y-1/2 p-2 text-gray-500 hover:text-red-400 transition-colors"
                    >
                      <FaTimes />
                    </button>
                  )}

                  <button
                    onClick={() => search(query)}
                    disabled={loading || !query.trim()}
                    className={`absolute right-2 top-1/2 transform -translate-y-1/2 px-6 py-2 rounded-lg font-semibold text-sm transition-all duration-300 ${
                      loading || !query.trim()
                        ? "bg-white/5 text-gray-500 cursor-not-allowed"
                        : "bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-900/20 hover:scale-105"
                    }`}
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Loading</span>
                      </div>
                    ) : (
                      "Search"
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Recent Searches */}
            {recentSearches.searches.length > 0 && (
              <div className="mt-4 w-full max-w-2xl animate-fade-in">
                <div className="flex items-center justify-between mb-3 text-xs md:text-sm text-gray-400 px-1">
                  <button
                    onClick={() => setIsHistoryVisible(!isHistoryVisible)}
                    className="flex items-center gap-2 hover:text-white transition-colors"
                  >
                    <FaHistory className="w-3 h-3 md:w-4 md:h-4" />
                    <span className="font-medium">Recent Searches</span>
                    {isHistoryVisible ? (
                      <FaChevronUp className="w-3 h-3" />
                    ) : (
                      <FaChevronDown className="w-3 h-3" />
                    )}
                  </button>
                  {isHistoryVisible && (
                    <button
                      onClick={recentSearches.clear}
                      className="flex items-center gap-1.5 text-red-400 hover:text-red-300 transition-colors group"
                    >
                      <FaTrash className="w-3 h-3" />
                      <span className="group-hover:underline">
                        Clear History
                      </span>
                    </button>
                  )}
                </div>

                {isHistoryVisible && (
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    {recentSearches.searches.map(
                      (term, index) => (
                        <button
                          key={index}
                          onClick={() => search(term)}
                          className="group flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all duration-200 text-sm text-gray-300 hover:text-emerald-300"
                        >
                          <span>{term}</span>
                        </button>
                      )
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="text-sm text-gray-400 mb-6 text-center max-w-2xl mx-auto">
            {mode === "player"
              ? `Viewing player's clan logs (up to ${MAX_LOGS}). Filter by message content, player name, or clan name.`
              : `Viewing clan logs (up to ${MAX_LOGS}). Use the filter below to narrow down messages or find specific members.`}
          </p>

          {logs.length > 0 && (
            <div className="mb-6 flex justify-center">
              <div className="relative w-full max-w-lg group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    ></path>
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder={
                    mode === "player"
                      ? "Filter by keyword, player, or clan..."
                      : "Filter results..."
                  }
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-black/20 border border-emerald-700/30 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:bg-black/40 transition-all duration-300"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-900/20 border border-red-500/30 text-red-200 text-center backdrop-blur-sm">
              {error}
            </div>
          )}

          {filteredLogs.length > 0 && (
            <p className="text-sm text-emerald-400/80 mb-4 text-center font-medium">
              Showing {filteredLogs.length.toLocaleString()} log
              {filteredLogs.length === 1 ? "" : "s"} (loaded{" "}
              {logs.length.toLocaleString()})
            </p>
          )}

          {filteredLogs.length > 0 ? (
            <div className="rounded-xl border border-emerald-800/30 bg-white/5 overflow-hidden shadow-inner backdrop-blur-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-emerald-950/20 text-emerald-100/90 text-xs md:text-sm uppercase tracking-wider">
                    <tr>
                      <th className="px-4 md:px-6 py-3 md:py-4 font-semibold border-b border-emerald-800/30">
                        #
                      </th>
                      {mode === "player" && (
                        <th className="px-4 md:px-6 py-3 md:py-4 font-semibold border-b border-emerald-800/30">
                          Clan
                        </th>
                      )}
                      <th className="px-4 md:px-6 py-3 md:py-4 font-semibold border-b border-emerald-800/30">
                        Member
                      </th>
                      <th className="px-4 md:px-6 py-3 md:py-4 font-semibold border-b border-emerald-800/30">
                        Message
                      </th>
                      <th className="px-4 md:px-6 py-3 md:py-4 font-semibold border-b border-emerald-800/30">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-emerald-800/20 text-xs md:text-sm text-gray-300">
                    {filteredLogs.map((log, idx) => (
                      <tr
                        key={`${log.timestamp}-${idx}`}
                        className="hover:bg-emerald-600/5 transition-colors duration-150 group"
                      >
                        <td className="px-4 md:px-6 py-3 md:py-3.5 text-gray-500 font-mono text-[10px] md:text-xs">
                          {idx + 1}
                        </td>
                        {mode === "player" && (
                          <td className="px-4 md:px-6 py-3 md:py-3.5 text-emerald-300 font-medium">
                            {log.clanName ?? "—"}
                          </td>
                        )}
                        <td className="px-4 md:px-6 py-3 md:py-3.5 font-medium text-white group-hover:text-emerald-200 transition-colors">
                          {log.memberUsername ?? "Unknown"}
                        </td>
                        <td className="px-4 md:px-6 py-3 md:py-3.5 leading-relaxed">
                          {log.message}
                        </td>
                        <td className="px-4 md:px-6 py-3 md:py-3.5 text-gray-400 whitespace-nowrap text-[10px] md:text-xs">
                          {new Date(log.timestamp).toLocaleString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            !loading &&
            logs.length > 0 && (
              <div className="p-8 text-center text-gray-400 bg-black/20 rounded-xl border border-white/5">
                <p>No logs match your filter.</p>
              </div>
            )
          )}

          {!loading && logs.length === 0 && !error && (
            <div className="p-12 text-center text-gray-400 bg-white/5 rounded-2xl border-2 border-dashed border-white/10">
              <div className="inline-flex items-center justify-center p-4 bg-emerald-500/10 rounded-full mb-4 text-emerald-400">
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  ></path>
                </svg>
              </div>
              <p className="text-lg font-medium text-gray-300">
                No logs to display
              </p>
              <p className="mt-2 text-sm text-gray-500">
                {mode === "player"
                  ? query
                    ? "No clan logs found for this player."
                    : "Search a player above to see their clan history."
                  : query
                  ? "No logs found for this clan."
                  : "Search a clan above to start viewing their activity logs."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
