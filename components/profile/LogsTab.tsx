"use client";

import Link from "next/link";
import { useState } from "react";
import { TbSearch } from "react-icons/tb";
import LogList from "@/components/logs/LogList";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { useLogsQuery, type LogsMode } from "@/hooks/queries/useLogsQuery";
import type { ClanLog } from "@/types/clan.types";
import { formatNumber } from "@/utils/format";
import { getLogsPath } from "@/utils/search/searchPath";

const NO_LOGS: ClanLog[] = [];
/** The full history has its own page. */
const MAX_SHOWN = 50;

interface LogsTabProps {
  mode: LogsMode;
  /** Name that the logs know, left out when there is no clan to log. */
  name?: string;
  /** Said under the list. */
  note: string;
}

export default function LogsTab({ mode, name = "", note }: LogsTabProps) {
  const { data: logs = NO_LOGS, isLoading, error } = useLogsQuery(mode, name);
  const [filter, setFilter] = useState("");

  if (!name) return <EmptyState title="No clan logs">{note}</EmptyState>;

  const matching = logs.filter(({ message }) =>
    (message ?? "").toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <section className="ic-panel">
      <div className="ic-sec !mb-0">
        <h2 className="ic-h2">Clan logs</h2>
        {logs.length > 0 && (
          <span className="ic-tag">
            {formatNumber(logs.length)} {logs.length === 1 ? "entry" : "entries"}
          </span>
        )}
        <div className="ic-search ml-auto flex-[0_1_260px]">
          <TbSearch size={20} />
          <input
            type="search"
            aria-label="Filter logs"
            placeholder="Filter logs"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="ic-input !h-10"
          />
        </div>
      </div>

      {isLoading && (
        <Skeleton label="Loading clan logs" height={240} className="mt-5" />
      )}
      {error && <p className="ic-loss mt-5">{error.message}</p>}
      {!isLoading && !error && matching.length === 0 && (
        <p className="ic-soft mt-5">
          {logs.length === 0
            ? "Nothing in the clan logs yet."
            : "No logs match your filter."}
        </p>
      )}
      <LogList
        logs={matching.slice(0, MAX_SHOWN)}
        showMember={mode === "clan"}
      />

      <p className="ic-small ic-muted mt-4">
        {note}{" "}
        <Link
          href={getLogsPath(mode, name)}
          className="ic-link"
        >
          Open all logs
        </Link>
      </p>
    </section>
  );
}
