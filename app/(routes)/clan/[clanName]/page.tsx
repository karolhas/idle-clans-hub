"use client";

import { useMemo } from "react";
import { useParams } from "next/navigation";
import ClanActivity from "@/components/clan/ClanActivity";
import ClanCup from "@/components/clan/ClanCup";
import ClanDetailsCard from "@/components/clan/ClanDetailsCard";
import ClanHeader from "@/components/clan/ClanHeader";
import ClanMembersList from "@/components/clan/ClanMembersList";
import ClanSkills from "@/components/clan/ClanSkills";
import ClanUpgradesGrid from "@/components/clan/ClanUpgradesGrid";
import PvmStatsDisplay from "@/components/pvmstats/PvmStatsDisplay";
import ProfileSearchPage from "@/components/search/ProfileSearchPage";
import { useClanQuery } from "@/hooks/queries/useClanQuery";
import { useClanLeaderboardQuery } from "@/hooks/queries/useLeaderboardProfileQuery";
import { parseClanRanking } from "@/utils/clan/clanRanking";

export default function ClanPage() {
  const params = useParams<{ clanName: string }>();
  const clanName = decodeURIComponent(params.clanName);
  const { data: clanData, isLoading, error } = useClanQuery(clanName);
  const { data: leaderboardProfile } = useClanLeaderboardQuery(clanName);
  const { skillRanks, clanPvmStats } = useMemo(
    () => parseClanRanking(leaderboardProfile),
    [leaderboardProfile],
  );

  return (
    <ProfileSearchPage
      type="clan"
      name={clanName}
      loadedName={
        clanData && (clanData.clanName || clanData.guildName || clanName)
      }
      isLoading={isLoading}
    >
      {isLoading && (
        <p className="text-gray-400 mt-8">
          Loading clan data...
        </p>
      )}

      {error && (
        <p className="text-red-400 font-semibold mt-8">
          {error.message}
        </p>
      )}

      {clanData && (
        <div className="mt-8 space-y-8 animate-fade-in">
          <div className="relative bg-white/5 p-6 md:p-8 rounded-2xl border-2 border-white/10 hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group w-full shadow-2xl backdrop-blur-xl animate-fade-in">
            <ClanHeader
              clanName={clanData.clanName || clanName}
              memberCount={
                clanData.memberlist?.length || 0
              }
              clanData={clanData}
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ClanMembersList
                clanData={clanData}
                clanName={clanName}
              />

              <ClanDetailsCard clanData={clanData} />
            </div>
          </div>

          <ClanActivity
            clanName={clanData.clanName || clanName}
            members={clanData.memberlist ?? []}
          />

          <ClanCup clanName={clanData.clanName || clanName} />

            {clanPvmStats && (
              <div className="relative bg-white/5 p-6 md:p-8 rounded-2xl border-2 border-white/10 hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group w-full shadow-2xl backdrop-blur-xl animate-fade-in">
                <h2 className="text-3xl font-bold text-teal-400 mb-6 tracking-tight">
                  PvM Stats
                </h2>

                <PvmStatsDisplay
                  stats={clanPvmStats}
                />
              </div>
            )}

          <div className="space-y-8">
            {clanData.skills && (
              <ClanSkills
                skills={clanData.skills}
                ranks={skillRanks}
              />
            )}

            {clanData.serializedUpgrades && (
              <ClanUpgradesGrid
                serializedUpgrades={
                  clanData.serializedUpgrades
                }
                repeatableUpgradeCounts={
                  clanData.repeatableUpgradeCounts
                }
              />
            )}
          </div>
        </div>
      )}
    </ProfileSearchPage>
  );
}
