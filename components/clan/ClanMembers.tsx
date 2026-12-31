"use client";

import Link from "next/link";
import { useMemo, useState, type ReactElement } from "react";
import { TbCrown, TbHistory, TbStar, TbUser } from "react-icons/tb";
import Bar from "@/components/ui/Bar";
import Pic from "@/components/ui/Pic";
import Segmented from "@/components/ui/Segmented";
import { useClanActivityQuery } from "@/hooks/queries/useClanActivityQuery";
import type { ClanData } from "@/types/clan.types";
import {
  getMemberActivity,
  getSkillGains,
  type MemberActivity,
} from "@/utils/clan/clanActivity";
import {
  getClanHouse,
  getClanRole,
  type ClanRole,
} from "@/utils/clan/clanDetails";
import { formatNumber } from "@/utils/format";
import type { Tier } from "@/utils/player/prestige";
import { getLogsPath, getSearchPath } from "@/utils/search/searchPath";

/** The game's API keeps no more than 7 days. */
const PERIODS = [
  { value: 24, label: "24 hours" },
  { value: 72, label: "3 days" },
  { value: 168, label: "7 days" },
];
const DEFAULT_PERIOD = 168;
const TOP_SKILLS = 3;
const HOUSE_SIZE = 120;

const ROLE_ICONS: Record<ClanRole, { icon: ReactElement; tier: Tier }> = {
  Leader: { icon: <TbCrown size={20} />, tier: "gold" },
  Deputy: { icon: <TbStar size={20} />, tier: "blue" },
  Member: { icon: <TbUser size={20} />, tier: "none" },
};

interface ClanMembersProps {
  clan: ClanData;
  name: string;
}

/** Members with the XP that each of them gained for the clan. */
export default function ClanMembers({ clan, name }: ClanMembersProps) {
  const [hours, setHours] = useState(DEFAULT_PERIOD);
  const { data, isPending, error } = useClanActivityQuery(name, hours);
  const activity = useMemo(
    () => getMemberActivity(clan.memberlist ?? [], data),
    [clan.memberlist, data]
  );
  const roles = new Map(
    (clan.memberlist ?? []).map(({ memberName, rank }) => [
      memberName,
      getClanRole(rank),
    ])
  );
  const activeCount = activity.filter(
    ({ isMember, xp }) => isMember && xp > 0
  ).length;
  const topSkill = getSkillGains(data?.skillTotals ?? {})[0];

  return (
    <>
      <AboutClan clan={clan} />
      <section className="ic-panel ic-panel-table">
        <div className="ic-panel-head px-6">
          <h2 className="ic-h2">Members and XP gained</h2>
          <Segmented
            label="Period"
            options={PERIODS}
            value={hours}
            onChange={setHours}
          />
        </div>
        {error && <p className="ic-loss px-6 pb-4">{error.message}</p>}
        {data && (
          <p className="ic-soft px-6 pb-4">
            <span className="ic-gain ic-strong">
              +{formatNumber(data.totalExperience)} XP
            </span>{" "}
            from {activeCount} of {roles.size} members
            {topSkill && `, most in ${topSkill.name}`}.
          </p>
        )}
        <div className="ic-scrollx">
          <table className="ic-table ic-fit">
            <thead>
              <tr>
                <th scope="col">Member</th>
                <th scope="col" className="ic-hide-sm">
                  Top skills
                </th>
                <th scope="col" className="r">
                  XP gained
                </th>
                <th scope="col" className="ic-hide-sm r">
                  Share
                </th>
                <th scope="col">
                  <span className="ic-vh">Logs</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {activity.map((member) => (
                <MemberRow
                  key={member.memberName}
                  member={member}
                  role={roles.get(member.memberName)}
                  topXp={activity[0].xp}
                  isLoading={isPending}
                />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function AboutClan({ clan }: { clan: ClanData }) {
  const house = getClanHouse(clan.houseId);
  if (!clan.recruitmentMessage && !house) return null;
  return (
    <section className="ic-panel flex flex-wrap items-center gap-x-8 gap-y-4">
      {house && (
        <Pic
          src={house.image}
          alt={`Clan house: ${house.name}`}
          size={HOUSE_SIZE}
          className="object-contain"
        />
      )}
      <div className="min-w-0 flex-[1_1_280px]">
        <h2 className="ic-h2 mb-2">About the clan</h2>
        <p className="ic-soft max-w-[72ch] whitespace-pre-wrap break-words">
          {clan.recruitmentMessage || "This clan has not written anything yet."}
        </p>
      </div>
    </section>
  );
}

interface MemberRowProps {
  member: MemberActivity;
  /** Missing for a player who left the clan. */
  role?: ClanRole;
  /** XP of the most active member, who gets a full bar. */
  topXp: number;
  isLoading: boolean;
}

function MemberRow({ member, role, topXp, isLoading }: MemberRowProps) {
  const { memberName, displayName, xp, share, skills } = member;
  const { icon, tier } = ROLE_ICONS[role ?? "Member"];
  const isIdle = xp <= 0;

  const getGain = () => {
    if (isLoading) return "…";
    return isIdle ? "No XP" : `+${formatNumber(xp)}`;
  };

  return (
    <tr>
      <th scope="row">
        <span className="ic-item">
          <span data-tier={tier} className="ic-logpic">
            {icon}
          </span>
          <span className="min-w-0">
            <Link
              href={getSearchPath("player", memberName)}
              prefetch={false}
              className="ic-strong block hover:text-accent-text"
            >
              {displayName}
            </Link>
            <span className="ic-cap ic-muted font-normal">
              {role ?? "Not in the clan now"}
            </span>
          </span>
        </span>
      </th>
      <td className="ic-hide-sm">
        <span className="flex gap-2">
          {skills.slice(0, TOP_SKILLS).map((skill) => (
            <span
              key={skill.name}
              title={`${skill.name}: ${formatNumber(skill.xp)} XP`}
            >
              <Pic src={`/skills/${skill.icon}.png`} alt={skill.name} size={24} />
            </span>
          ))}
        </span>
      </td>
      <td className="r">
        <span className={isIdle ? "ic-muted" : "ic-gain ic-strong"}>
          {getGain()}
        </span>
      </td>
      <td className="ic-hide-sm r w-[180px]">
        {!isIdle && (
          <span className="flex items-center gap-3">
            <Bar
              value={(xp / topXp) * 100}
              label={`${(share * 100).toFixed(1)}% of the clan's XP`}
              className="flex-1"
            />
            <span className="ic-small ic-soft w-12">
              {(share * 100).toFixed(1)}%
            </span>
          </span>
        )}
      </td>
      <td className="w-14">
        <Link
          href={getLogsPath("player", memberName)}
          prefetch={false}
          title={`Logs of ${displayName}`}
          aria-label={`Logs of ${displayName}`}
          className="ic-iconbtn"
        >
          <TbHistory size={20} />
        </Link>
      </td>
    </tr>
  );
}
