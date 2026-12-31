import type { ClanLog } from "@/types/clan.types";
import { capitalize, toSentence } from "@/utils/format";

export type LogKind =
  | "quest"
  | "buff"
  | "loot"
  | "vault"
  | "event"
  | "member"
  | "settings"
  | "other";

export interface LogEntry {
  kind: LogKind;
  /** Who did it, when the message says so. */
  member?: string;
  title: string;
  note?: string;
}

interface Rule {
  pattern: RegExp;
  kind: LogKind;
  /** Without it, the title is the message itself. */
  build?: (match: RegExpMatchArray) => Pick<LogEntry, "title" | "note">;
}

/** "SkillingTickets (+100%)" becomes "Skilling tickets, +100%". */
const formatReward = (reward: string) =>
  reward.replace(
    /^(\w+) \((.+)\)$/,
    (_, name: string, bonus: string) => `${toSentence(name)}, ${bonus}`
  );

/** Splits joined names in a list: "GuardiansOfTheCitadel, Kronos". */
const formatList = (names: string) =>
  names.replace(/([a-z])([A-Z])/g, "$1 $2");

const RULES: Rule[] = [
  {
    pattern: /^claimed the clan quest reward (.+?) for (.+)$/,
    kind: "quest",
    build: ([, reward, items]) => ({
      title: `Claimed a clan quest reward: ${formatReward(reward)}`,
      note: `For ${formatList(items)}`,
    }),
  },
  {
    pattern: /^weekly clan quest completed \((.+)\)\. (.+)$/i,
    kind: "quest",
    build: ([, items, result]) => ({
      title: `Weekly clan quest completed: ${formatList(items)}`,
      note: result,
    }),
  },
  {
    pattern: /^(rerolled a weekly clan quest.*?)\. (Old: .+)$/,
    kind: "quest",
    build: ([, action, change]) => ({
      title: capitalize(action),
      note: formatList(change),
    }),
  },
  { pattern: /clan quest/i, kind: "quest" },
  {
    pattern: /^cleared the clan buff (.+)$/,
    kind: "buff",
    build: ([, buff]) => ({ title: `Cleared a clan buff: ${formatReward(buff)}` }),
  },
  {
    pattern: /^received (\d+)x (.+) in their clan loot from the (.+)$/,
    kind: "loot",
    build: ([, count, item, source]) => ({
      title: `Received ${count} ${item}`,
      note: `Clan loot from the ${source}`,
    }),
  },
  {
    pattern: /^has started an? (\w+) event with (\d+) participants?$/,
    kind: "event",
    build: ([, event, count]) => ({
      title: `Started a clan event: ${toSentence(event)}`,
      note: `${count} ${count === "1" ? "participant" : "participants"}`,
    }),
  },
  { pattern: /vault|^added |^withdrew /, kind: "vault" },
  {
    pattern: /\b(joined|left|kicked|promoted|demoted|invited|accepted)\b/,
    kind: "member",
  },
  { pattern: /^(updated|purchased|changed|upgraded|bought|set)\b/, kind: "settings" },
];

/** The name before the action; the log can belong to someone else. */
const MEMBER =
  /^(\S+) (?=(?:has|was|joined|left|received|claimed|cleared|rerolled|added|withdrew|updated|purchased|set|changed|upgraded|bought|promoted|demoted|kicked|invited|accepted)\b)/;

/** Turns a message of the game into a title and a note. */
export const parseClanLog = ({ message, memberUsername }: ClanLog): LogEntry => {
  const text = (message ?? "").trim().replace(/\.$/, "");
  const member =
    memberUsername && text.startsWith(`${memberUsername} `)
      ? memberUsername
      : text.match(MEMBER)?.[1];
  const action = member ? text.slice(member.length + 1) : text;

  for (const { pattern, kind, build } of RULES) {
    const match = action.match(pattern);
    if (match) {
      return { kind, member, ...(build?.(match) ?? { title: capitalize(action) }) };
    }
  }
  return { kind: "other", member, title: capitalize(action) };
};

export interface LogDay {
  /** "31 December 2026" */
  title: string;
  logs: ClanLog[];
}

/** Groups logs by day in the player's time zone; keeps their order. */
export const groupLogsByDay = (logs: ClanLog[]): LogDay[] => {
  const days = new Map<string, ClanLog[]>();
  for (const log of logs) {
    const title = new Date(log.timestamp).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    days.set(title, [...(days.get(title) ?? []), log]);
  }
  return [...days].map(([title, dayLogs]) => ({ title, logs: dayLogs }));
};
