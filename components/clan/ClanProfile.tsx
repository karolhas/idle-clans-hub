"use client";

import { useMemo } from "react";
import {
  TbArrowBigUpLines,
  TbChartBar,
  TbHistory,
  TbSwords,
  TbTrophy,
  TbUsers,
} from "react-icons/tb";
import BossesTab from "@/components/profile/BossesTab";
import LogsTab from "@/components/profile/LogsTab";
import ProfileTabs, { type ProfileTab } from "@/components/profile/ProfileTabs";
import SkillsTab from "@/components/profile/SkillsTab";
import EmptyState from "@/components/ui/EmptyState";
import { useClanLeaderboardQuery } from "@/hooks/queries/useLeaderboardProfileQuery";
import type { ClanData } from "@/types/clan.types";
import { getClanExperiences } from "@/utils/clan/clanDetails";
import { parseClanRanking } from "@/utils/clan/clanRanking";
import { getBossStats, getSkillStats } from "@/utils/player/playerStats";
import ClanCup from "./ClanCup";
import ClanHeader from "./ClanHeader";
import ClanMembers from "./ClanMembers";
import ClanUpgrades from "./ClanUpgrades";

const TABS = [
  { id: "members", title: "Members", icon: <TbUsers size={18} /> },
  { id: "skills", title: "Skills", icon: <TbChartBar size={18} /> },
  { id: "bosses", title: "Bosses", icon: <TbSwords size={18} /> },
  { id: "cup", title: "Clan Cup", icon: <TbTrophy size={18} /> },
  { id: "upgrades", title: "Upgrades", icon: <TbArrowBigUpLines size={18} /> },
  { id: "logs", title: "Logs", icon: <TbHistory size={18} /> },
] as const satisfies ProfileTab[];

interface ClanProfileProps {
  clan: ClanData;
  name: string;
}

export default function ClanProfile({ clan, name }: ClanProfileProps) {
  const { data: ranking } = useClanLeaderboardQuery(name);
  const skills = useMemo(
    () => getSkillStats(getClanExperiences(clan.skills), ranking),
    [clan.skills, ranking]
  );
  const bosses = useMemo(() => {
    const { clanPvmStats } = parseClanRanking(ranking);
    return clanPvmStats && getBossStats(clanPvmStats, ranking);
  }, [ranking]);

  return (
    <>
      <ClanHeader
        clan={clan}
        name={name}
        skills={skills}
        bosses={bosses ?? []}
        rank={ranking?.totalLevelResult?.rank}
      />
      <ProfileTabs label="Clan profile" tabs={TABS}>
        {(tab) => (
          <>
            {tab === "members" && <ClanMembers clan={clan} name={name} />}
            {tab === "skills" && <SkillsTab skills={skills} />}
            {tab === "bosses" &&
              (bosses ? (
                <BossesTab bosses={bosses} isClan />
              ) : (
                <EmptyState title="This clan is not in the boss rankings yet." />
              ))}
            {tab === "cup" && <ClanCup clanName={name} />}
            {tab === "upgrades" && <ClanUpgrades clan={clan} />}
            {tab === "logs" && (
              <LogsTab mode="clan" name={name} note={`Logs of ${name}.`} />
            )}
          </>
        )}
      </ProfileTabs>
    </>
  );
}
