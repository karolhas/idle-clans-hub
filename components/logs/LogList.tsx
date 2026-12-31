import Link from "next/link";
import type { ReactElement } from "react";
import {
  TbCalendarEvent,
  TbEraser,
  TbGift,
  TbHistory,
  TbLock,
  TbPackage,
  TbSettings,
  TbUserPlus,
} from "react-icons/tb";
import type { ClanLog } from "@/types/clan.types";
import { groupLogsByDay, parseClanLog, type LogKind } from "@/utils/clan/clanLogs";
import type { Tier } from "@/utils/player/prestige";
import { getSearchPath } from "@/utils/search/searchPath";

const KINDS: Record<LogKind, { icon: ReactElement; tier: Tier }> = {
  quest: { icon: <TbGift size={20} />, tier: "green" },
  buff: { icon: <TbEraser size={20} />, tier: "orange" },
  loot: { icon: <TbPackage size={20} />, tier: "purple" },
  vault: { icon: <TbLock size={20} />, tier: "blue" },
  event: { icon: <TbCalendarEvent size={20} />, tier: "cyan" },
  member: { icon: <TbUserPlus size={20} />, tier: "gold" },
  settings: { icon: <TbSettings size={20} />, tier: "pink" },
  other: { icon: <TbHistory size={20} />, tier: "none" },
};

const formatTime = (timestamp: string) =>
  new Date(timestamp).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

interface LogListProps {
  logs: ClanLog[];
  /** Left out on a page about one player. */
  showMember?: boolean;
  showClan?: boolean;
}

/** Clan logs grouped by day, the newest first. */
export default function LogList({
  logs,
  showMember = false,
  showClan = false,
}: LogListProps) {
  return groupLogsByDay(logs).map((day) => (
    <section key={day.title}>
      <h3 className="ic-h3 ic-soft mt-5">{day.title}</h3>
      <ul>
        {day.logs.map((log, index) => (
          <LogRow
            key={`${log.timestamp}-${index}`}
            log={log}
            showMember={showMember}
            showClan={showClan}
          />
        ))}
      </ul>
    </section>
  ));
}

function LogRow({
  log,
  showMember,
  showClan,
}: Required<Omit<LogListProps, "logs">> & { log: ClanLog }) {
  const { kind, member, title, note } = parseClanLog(log);
  const { icon, tier } = KINDS[kind];
  const details = [note, showClan && log.clanName].filter(Boolean).join(" · ");

  return (
    <li className="ic-log">
      <span data-tier={tier} className="ic-logpic">
        {icon}
      </span>
      <span className="min-w-0 break-words">
        <span className="ic-strong block leading-[22px]">{title}</span>
        <span className="ic-small ic-soft">
          {showMember && member && (
            <Link
              href={getSearchPath("player", member)}
              prefetch={false}
              className="ic-link"
            >
              {member}
            </Link>
          )}
          {showMember && member && details && " · "}
          {details}
        </span>
      </span>
      <time dateTime={log.timestamp} className="ic-small ic-muted">
        {formatTime(log.timestamp)}
      </time>
    </li>
  );
}
