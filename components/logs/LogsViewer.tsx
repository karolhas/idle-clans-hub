"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { TbSearch } from "react-icons/tb";
import RecentNames from "@/components/search/RecentNames";
import EmptyState from "@/components/ui/EmptyState";
import SearchField from "@/components/ui/SearchField";
import Segmented from "@/components/ui/Segmented";
import Skeleton from "@/components/ui/Skeleton";
import {
  MAX_LOGS,
  useLogsQuery,
  type LogsMode,
} from "@/hooks/queries/useLogsQuery";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import type { ClanLog } from "@/types/clan.types";
import { formatNumber } from "@/utils/format";
import { getSearchPath } from "@/utils/search/searchPath";
import LogList from "./LogList";

const NO_LOGS: ClanLog[] = [];
const PAGE_SIZE = 50;

const MODES: { value: LogsMode; label: string }[] = [
  { value: "player", label: "Player" },
  { value: "clan", label: "Clan" },
];

/** What happened in a clan, or what one player did in it. */
export default function LogsViewer() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // The URL decides which logs are shown, so a link always opens the same view
  const mode: LogsMode = searchParams.get("mode") === "clan" ? "clan" : "player";
  const urlQuery = searchParams.get("q")?.trim() ?? "";

  const [query, setQuery] = useState(urlQuery);
  const [filter, setFilter] = useState("");
  const [shownCount, setShownCount] = useState(PAGE_SIZE);

  const {
    data: logs = NO_LOGS,
    error,
    isFetching,
    isLoading,
    refetch,
  } = useLogsQuery(mode, urlQuery);

  const playerSearches = useRecentSearches("logsPlayer");
  const clanSearches = useRecentSearches("logsClan");
  const recentSearches = mode === "player" ? playerSearches : clanSearches;
  const { add: saveSearch } = recentSearches;

  useEffect(() => {
    if (urlQuery) saveSearch(urlQuery);
  }, [urlQuery, saveSearch]);

  const changeFilter = (text: string) => {
    setFilter(text);
    setShownCount(PAGE_SIZE);
  };

  const updateUrl = (nextQuery: string, nextMode: LogsMode) => {
    const params = new URLSearchParams({ mode: nextMode });
    if (nextQuery) params.set("q", nextQuery);
    window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
  };

  const search = (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    if (trimmed === urlQuery) refetch();
    else {
      changeFilter("");
      updateUrl(trimmed, mode);
    }
  };

  // The typed name stays, but is not searched until the user asks for it
  const changeMode = (nextMode: LogsMode) => {
    changeFilter("");
    updateUrl("", nextMode);
  };

  const filteredLogs = useMemo(() => {
    const term = filter.trim().toLowerCase();
    return logs.filter(({ message, memberUsername, clanName }) =>
      [message, memberUsername, mode === "player" && clanName].some(
        (text) => text && text.toLowerCase().includes(term)
      )
    );
  }, [logs, filter, mode]);

  const showMore = () => setShownCount((count) => count + PAGE_SIZE);

  return (
    <>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          search(query);
        }}
        className="ic-toolbar"
      >
        <Segmented
          label="Whose logs"
          options={MODES}
          value={mode}
          onChange={changeMode}
        />
        <div className="ic-search max-w-[420px] flex-[1_1_240px]">
          <TbSearch size={20} />
          <input
            type="text"
            aria-label={mode === "player" ? "Player name" : "Clan name"}
            placeholder={mode === "player" ? "Player name" : "Clan name"}
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="ic-input"
          />
        </div>
        <button
          type="submit"
          disabled={isFetching || !query.trim()}
          className="ic-btn ic-btn-primary"
        >
          {isFetching ? "Loading" : "Show logs"}
        </button>
      </form>

      {!urlQuery && (
        <>
          <RecentNames
            title={mode === "player" ? "Recent players" : "Recent clans"}
            names={recentSearches.searches}
            onPick={search}
            onClear={recentSearches.clear}
          />
          <EmptyState
            picture="name"
            title={mode === "player" ? "Whose logs?" : "Which clan?"}
          >
            {mode === "player"
              ? "Type a player name to see what they did in their clan."
              : "Type a clan name to see who joined, left, donated and took from the vault."}
          </EmptyState>
        </>
      )}
      {urlQuery && isLoading && <Skeleton label="Loading logs" height={480} />}
      {error && (
        <EmptyState title="The logs did not load." isError>
          {error.message}
        </EmptyState>
      )}
      {urlQuery && !isLoading && !error && logs.length === 0 && (
        <EmptyState title={`Nothing in the logs about ${urlQuery}.`}>
          Check the name, or look for the {mode === "player" ? "clan" : "player"}{" "}
          instead.
        </EmptyState>
      )}

      {logs.length > 0 && (
        <section className="ic-panel">
          <div className="ic-sec !mb-0">
            <h2 className="ic-h2">
              <Link href={getSearchPath(mode, urlQuery)} prefetch={false}>
                {urlQuery}
              </Link>
            </h2>
            <span className="ic-tag">
              {filteredLogs.length === logs.length
                ? `${formatNumber(logs.length)} entries`
                : `${formatNumber(filteredLogs.length)} of ${formatNumber(logs.length)} entries`}
            </span>
            <SearchField
              label="Filter by word, player or clan"
              value={filter}
              onChange={changeFilter}
              className="ml-auto flex-[0_1_300px]"
            />
          </div>
          {filteredLogs.length === 0 && (
            <p className="ic-soft mt-5">No logs match your filter.</p>
          )}
          <LogList
            logs={filteredLogs.slice(0, shownCount)}
            showMember
            showClan={mode === "player"}
          />
          {filteredLogs.length > shownCount && (
            <button type="button" onClick={showMore} className="ic-btn mt-5">
              Show {Math.min(PAGE_SIZE, filteredLogs.length - shownCount)} more
            </button>
          )}
          <p className="ic-small ic-muted mt-4">
            The game keeps many more, but this page reads the newest {MAX_LOGS}.
          </p>
        </section>
      )}
    </>
  );
}
