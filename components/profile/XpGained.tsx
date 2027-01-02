"use client";

import { useState } from "react";
import Bar from "@/components/ui/Bar";
import CountUp from "@/components/ui/CountUp";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import Segmented from "@/components/ui/Segmented";
import Skeleton from "@/components/ui/Skeleton";
import { usePlayerExperienceQuery } from "@/hooks/queries/usePlayerExperienceQuery";
import type { PlayerExperience } from "@/types/clan.types";
import type { Player } from "@/types/player.types";
import type { SkillGain } from "@/utils/clan/clanActivity";
import { formatNumber, pluralize } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";
import { getDailyGains, getPlayerSkillGains } from "@/utils/player/xpGained";

const DAY = 24;
const WEEK = 168;

const PERIODS = [
  { value: DAY, label: "24 hours" },
  { value: WEEK, label: "7 days" },
];

const MAX_SKILLS = 6;
const CHART_HEIGHT = 56;
const MIN_COLUMN_HEIGHT = 2;

interface XpGainedProps {
  player: Player;
  /** One column, for a narrow panel next to another one. */
  isNarrow?: boolean;
}

/** Which skills the player trained in the last day or week. */
export default function XpGained({ player, isNarrow = false }: XpGainedProps) {
  const [hours, setHours] = useState(DAY);
  const day = usePlayerExperienceQuery(player, DAY);
  const week = usePlayerExperienceQuery(player, WEEK);
  const { data, isPending, error } = hours === DAY ? day : week;

  if (!player.guildName) {
    return (
      <Panel title="XP gained" picture={PICTURES.skills}>
        <p className="ic-soft">
          The game counts gained XP only for players who are in a clan.
        </p>
      </Panel>
    );
  }

  const days = week.data && <DailyChart timeline={week.data.timeline} />;

  return (
    <Panel
      title="XP gained"
      picture={PICTURES.skills}
      className={isNarrow ? "ic-gainpanel" : ""}
      action={
        <Segmented
          label="Period"
          options={PERIODS}
          value={hours}
          onChange={setHours}
        />
      }
    >
      {isPending && <Skeleton label="Loading gained XP" height={120} />}
      {error && <p className="ic-loss">{error.message}</p>}
      {!isPending && !error && (
        <div
          key={hours}
          className={`ic-gained ic-enter ${isNarrow ? "ic-gained-tall" : ""}`}
        >
          <div>
            <p className="ic-figure ic-gain">
              +<CountUp value={data?.totalExperience ?? 0} />
            </p>
            <p className="ic-small ic-soft">
              XP in the last {hours === DAY ? "24 hours" : "7 days"}
            </p>
            {!isNarrow && hours === WEEK && days}
          </div>
          <SkillGains gains={getPlayerSkillGains(data)} />
        </div>
      )}
      {isNarrow && days && (
        <div className="ic-week">
          <p className="ic-small ic-soft">XP per day, last 7 days</p>
          {days}
        </div>
      )}
    </Panel>
  );
}

function SkillGains({ gains }: { gains: SkillGain[] }) {
  if (gains.length === 0) {
    return <p className="ic-soft">No skill gained XP in this period.</p>;
  }
  const hiddenCount = gains.length - MAX_SKILLS;
  return (
    <div>
      <ul className="ic-gainlist">
        {gains.slice(0, MAX_SKILLS).map(({ name, icon, xp }) => (
          <li key={name} className="ic-gainrow">
            <Pic src={`/skills/${icon}.png`} size={30} />
            <span className="ic-strong">{name}</span>
            <span className="ic-gain ic-strong">+{formatNumber(xp)}</span>
            <Bar
              value={(xp / gains[0].xp) * 100}
              label={`${name}: ${formatNumber(xp)} XP`}
            />
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <p className="ic-small ic-muted mt-3">
          and {hiddenCount} more {pluralize(hiddenCount, "skill")}
        </p>
      )}
    </div>
  );
}

const formatWeekday = (date: Date) =>
  date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });

const getColumnHeight = (xp: number, mostXp: number) =>
  Math.max(MIN_COLUMN_HEIGHT, Math.round((xp / mostXp) * CHART_HEIGHT));

function DailyChart({ timeline }: Pick<PlayerExperience, "timeline">) {
  const [now] = useState(Date.now);
  const days = getDailyGains(timeline, now);
  const mostXp = Math.max(1, ...days.map(({ xp }) => xp));
  return (
    <ul aria-label="XP per day" className="ic-days">
      {days.map(({ date, xp }) => (
        <li key={date.getTime()}>
          <span title={`${formatNumber(xp)} XP`}>
            <i style={{ height: getColumnHeight(xp, mostXp) }} />
          </span>
          {formatWeekday(date)}
          <b className="ic-vh">{formatNumber(xp)} XP</b>
        </li>
      ))}
    </ul>
  );
}
