"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaBolt } from "react-icons/fa";
import { useClanActivityQuery } from "@/hooks/queries/useClanActivityQuery";
import type { Clan } from "@/types/clan.types";
import {
  getMemberActivity,
  getSkillGains,
  type MemberActivity,
  type SkillGain,
} from "@/utils/clan/clanActivity";
import { getSearchPath } from "@/utils/search/searchPath";
import ClanSection, {
  ClanSectionLoading,
  ClanSectionStats,
} from "./ClanSection";

// The game's API keeps no more than 7 days
const PERIODS = [
  { value: 24, label: "24 hours" },
  { value: 72, label: "3 days" },
  { value: 168, label: "7 days" },
];
const DEFAULT_PERIOD = 168;
const TOP_SKILLS = 3;

const formatXp = (xp: number) => Math.floor(xp).toLocaleString("en-US");

interface ClanActivityProps {
  clanName: string;
  members: Clan[];
}

export default function ClanActivity({ clanName, members }: ClanActivityProps) {
  const [hours, setHours] = useState(DEFAULT_PERIOD);
  const { data, isLoading, error } = useClanActivityQuery(clanName, hours);
  const activity = useMemo(
    () => getMemberActivity(members, data),
    [members, data],
  );
  const topSkill = getSkillGains(data?.skillTotals ?? {})[0];
  const activeMembers = activity.filter(
    ({ isMember, xp }) => isMember && xp > 0,
  ).length;

  return (
    <ClanSection
      title="Clan Activity"
      icon={<FaBolt />}
      switchLabel="Activity period"
      options={PERIODS}
      selected={hours}
      onSelect={setHours}
    >
      {isLoading && <ClanSectionLoading label="Loading clan activity" />}
      {error && <p className="text-red-400">{error.message}</p>}
      {!isLoading && !error && (
        <>
          <ClanSectionStats
            stats={[
              {
                label: "XP gained",
                value: formatXp(data?.totalExperience ?? 0),
              },
              {
                label: "Active members",
                value: `${activeMembers}/${members.length}`,
              },
              ...(topSkill
                ? [{ label: "Top skill", value: <SkillIcon {...topSkill} /> }]
                : []),
            ]}
          />
          <ol className="bg-black/30 rounded-xl border border-white/5 overflow-hidden">
            {activity.map((member, index) => (
              <MemberRow
                key={member.memberName}
                member={member}
                place={index + 1}
                topXp={activity[0].xp}
              />
            ))}
          </ol>
        </>
      )}
    </ClanSection>
  );
}

interface MemberRowProps {
  member: MemberActivity;
  place: number;
  /** XP of the most active member, who gets a full bar. */
  topXp: number;
}

function MemberRow({ member, place, topXp }: MemberRowProps) {
  const { memberName, displayName, isMember, xp, share, skills } = member;
  const isIdle = xp <= 0;

  return (
    <li className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] md:grid-cols-[2rem_minmax(0,1fr)_7rem_minmax(0,1fr)_11rem] items-center gap-x-3 gap-y-2 p-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
      <span className="text-center text-gray-500 font-mono text-sm">
        {place}
      </span>
      <span className="truncate">
        <Link
          href={getSearchPath("player", memberName)}
          prefetch={false}
          className={`font-medium hover:text-emerald-400 transition-colors ${
            isIdle ? "text-gray-500" : "text-gray-200"
          }`}
        >
          {displayName}
        </Link>
        {!isMember && (
          <span className="ml-2 text-xs text-gray-500">not in the clan now</span>
        )}
      </span>
      <span className="hidden md:flex gap-2">
        {skills.slice(0, TOP_SKILLS).map((skill) => (
          <SkillIcon key={skill.name} {...skill} iconOnly />
        ))}
      </span>
      <span className="hidden md:block h-2 bg-black/40 rounded-full overflow-hidden">
        <span
          className="block h-full bg-gradient-to-r from-emerald-600 to-teal-400"
          style={{ width: `${topXp > 0 ? (xp / topXp) * 100 : 0}%` }}
        />
      </span>
      <span className="text-right font-mono text-sm">
        {isIdle ? (
          <span className="text-gray-500">No XP</span>
        ) : (
          <>
            <span className="text-emerald-400">{formatXp(xp)}</span>
            <span className="inline-block w-14 text-gray-500">
              {(share * 100).toFixed(1)}%
            </span>
          </>
        )}
      </span>
    </li>
  );
}

function SkillIcon({
  name,
  icon,
  xp,
  iconOnly = false,
}: SkillGain & { iconOnly?: boolean }) {
  return (
    <span
      className="inline-flex items-center gap-2"
      title={`${name}: ${formatXp(xp)} XP`}
    >
      <Image
        src={`/skills/${icon}.png`}
        alt={iconOnly ? name : ""}
        width={24}
        height={24}
        className="object-contain"
      />
      {!iconOnly && name}
    </span>
  );
}
