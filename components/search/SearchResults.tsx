"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  fetchClanByName,
  fetchLeaderboardProfile,
} from "@/lib/api/apiService";
import PvmStatsDisplay from "@/components/pvmstats/PvmStatsDisplay";
import SkillDisplay from "@/components/skills/SkillDisplay";
import UpgradesDisplay from "@/components/upgrades/UpgradesDisplay";
import EquipmentDisplay from "@/components/player/EquipmentDisplay";
import ClanInfoModal from "@/components/modals/ClanInfoModal";
import LeaderboardDisplay from "@/components/leaderboard/LeaderboardDisplay";

import { Player } from "@/types/player.types";
import { ClanData } from "@/types/clan.types";
import { LeaderboardProfile, GameMode } from "@/types/leaderboard.types";

import {
  FaGamepad,
  FaShieldAlt,
  FaUser,
  FaUsers,
  FaInfoCircle,
  FaCalendarAlt,
  FaHistory,
  FaMedal,
  FaUserTag,
  FaTrophy,
} from "react-icons/fa";
import { GiSwordsEmblem, GiAlarmClock, GiWoodAxe } from "react-icons/gi";
import {
  formatProfileDate,
  formatRole,
  formatTitle,
  getPreviousNames,
} from "@/utils/player/profileDetails";
import { getLevel } from "@/utils/common/calculations/xpCalculations";

const LEADERBOARD_CACHE_DURATION = 5 * 60 * 1000;

function getCachedLeaderboard(
  username: string,
  gameMode: string,
): LeaderboardProfile | null {
  try {
    const raw = localStorage.getItem(`leaderboard_${username}_${gameMode}`);
    if (!raw) return null;
    const { data, timestamp }: { data: LeaderboardProfile; timestamp: number } =
      JSON.parse(raw);
    if (Date.now() - timestamp > LEADERBOARD_CACHE_DURATION) {
      localStorage.removeItem(`leaderboard_${username}_${gameMode}`);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function setCachedLeaderboard(
  username: string,
  gameMode: string,
  data: LeaderboardProfile,
): void {
  try {
    localStorage.setItem(
      `leaderboard_${username}_${gameMode}`,
      JSON.stringify({ data, timestamp: Date.now() }),
    );
  } catch {
    // storage quota exceeded or SSR — ignore
  }
}

const PLAYER_TAGS: Record<string, { label: string; color: string; icon: string; border: string }> = {
  Temsei: {
    label: "Game Dev",
    color: "bg-gradient-to-r from-slate-800 to-amber-900",
    icon: "👑",
    border: "border-2 border-amber-400",
  },
  HSK: {
    label: "Site Creator",
    color: "bg-gradient-to-r from-purple-600 to-fuchsia-500",
    icon: "⚡",
    border: "border-2 border-purple-300",
  },
  ZoEzi: {
    label: "Artist",
    color: "bg-gradient-to-r from-red-600 to-rose-500",
    icon: "🎨",
    border: "border-2 border-red-300",
  },
  Shakkuru: {
    label: "Site Helper",
    color: "bg-gradient-to-r from-blue-600 to-sky-500",
    icon: "🔧",
    border: "border-2 border-blue-300",
  },
  Dubz9: {
    label: "Site Helper",
    color: "bg-gradient-to-r from-blue-600 to-sky-500",
    icon: "🔧",
    border: "border-2 border-blue-300",
  },
  DonatorCasesHereKappaPride: {
    label: "Donator",
    color: "bg-gradient-to-r from-emerald-600 to-green-500",
    icon: "🪙",
    border: "border-2 border-green-300",
  },
};

interface SearchResultsProps {
  player?: Player | null;
  error?: string;
  onSearchMember?: (memberName: string) => void;
  onSearchClan?: (clanName: string) => void;
}

export default function SearchResults({
  player,
  error,
  onSearchMember,
  onSearchClan,
}: SearchResultsProps) {
  const [memberCount, setMemberCount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clanData, setClanData] = useState<ClanData | null>(null);
  const [leaderboardProfile, setLeaderboardProfile] =
    useState<LeaderboardProfile | null>(null);
  const [isFetchingLeaderboard, setIsFetchingLeaderboard] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const fetchMembers = async () => {
      if (player?.guildName) {
        try {
          const data = await fetchClanByName(player.guildName);
          setMemberCount(data.memberlist?.length || 0);
          setClanData(data);
        } catch (err) {
          console.error("Failed to fetch clan members:", err);
        }
      }
    };

    fetchMembers();
  }, [player?.guildName]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      if (!player?.username || !player?.gameMode) return;

      const validGameMode: GameMode =
        player.gameMode === "ironman" ? "ironman"
        : player.gameMode === "groupironman" ? "groupironman"
        : player.gameMode === "group_ironman" ? "groupironman"
        : "default";

      const cached = getCachedLeaderboard(player.username, validGameMode);
      if (cached) {
        setLeaderboardProfile(cached);
        return;
      }

      setIsFetchingLeaderboard(true);
      setLeaderboardProfile(null);
      try {
        const profile = await fetchLeaderboardProfile(
          player.username,
          validGameMode,
        );
        if (profile) {
          setCachedLeaderboard(player.username, validGameMode, profile);
          setLeaderboardProfile(profile);
        }
      } finally {
        setIsFetchingLeaderboard(false);
      }
    };

    fetchLeaderboard();
  }, [player?.username, player?.gameMode]);

  if (error) {
    return (
      <div className="mt-8 p-6 bg-red-50 border border-red-200 rounded-lg flex flex-col items-center space-y-4">
        <p className="text-red-600 text-lg">{error}</p>
      </div>
    );
  }

  if (!player) return null;

  const skillRanks: Record<string, number> = {};
  if (leaderboardProfile?.fields) {
    Object.entries(leaderboardProfile.fields).forEach(([key, value]) => {
      skillRanks[key.toLowerCase()] = value.rank;
    });
  }

  const title = formatTitle(player.equippedTitle);
  const roles = player.roles ?? [];
  const previousNames = getPreviousNames(player.previousNames, player.username);
  const creationDate = formatProfileDate(player.creationDate);
  const clanName = player.guildDisplayName || player.guildName || "No Clan";
  const clanJoinDate = player.guildName
    ? formatProfileDate(player.guildJoinDate)
    : null;

  const tag = PLAYER_TAGS[player.username] ?? null;

  return (
    <div className="mt-8 animate-fade-in">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-1 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-6">
          <div className="bg-white/5 p-6 rounded-2xl border-2 border-white/10 relative backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group">
            {tag && (
              <span
                className={`absolute top-0 right-0 px-4 py-2 ${tag.color} ${tag.border} text-white text-sm font-bold shadow-md flex items-center rounded-bl-xl rounded-tr-xl`}
                style={{ textShadow: "0px 1px 2px rgba(0,0,0,0.3)" }}
              >
                <span
                  className={`mr-1 ${
                    player.username === "Temsei" ? "text-amber-300" : ""
                  }`}
                >
                  {tag.icon}
                </span>
                {tag.label}
              </span>
            )}
            <div className="mb-6">
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors">
                Player Info
              </h2>
            </div>

            <p className="flex items-center mb-3 font-light text-gray-300">
              <FaUser className="mr-2 text-emerald-500" /> Nickname:
              <span className="text-white ml-2 font-semibold tracking-wide">
                {player.username}
              </span>
              {player.username && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(
                      `/logs?mode=player&q=${encodeURIComponent(
                        // Clan logs don't recognise names changed later
                        player.userId || player.username,
                      )}`,
                    );
                  }}
                  className="ml-3 text-xs px-2.5 py-1 rounded-md bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600 hover:text-white transition-all duration-300"
                  title={`View ${player.username}'s clan logs`}
                  aria-label={`View ${player.username}'s clan logs`}
                >
                  Logs
                </button>
              )}
            </p>

            {previousNames.length > 0 && (
              <p className="flex items-start mb-3 font-light text-gray-300">
                <FaHistory className="mr-2 mt-1 flex-shrink-0 text-emerald-500" />
                <span className="flex-shrink-0">Previous Names:</span>
                <span className="text-white ml-2 font-semibold tracking-wide break-words min-w-0">
                  {previousNames.join(", ")}
                </span>
              </p>
            )}
            {title && (
              <p className="flex items-center mb-3 font-light text-gray-300">
                <FaMedal className="mr-2 text-emerald-500" /> Title:
                <span className="text-white ml-2 font-semibold tracking-wide">
                  {title}
                </span>
              </p>
            )}
            {roles.length > 0 && (
              <p className="flex items-start mb-3 font-light text-gray-300">
                <FaUserTag className="mr-2 mt-1 flex-shrink-0 text-emerald-500" />
                <span className="flex-shrink-0">Roles:</span>
                <span className="ml-2 flex flex-wrap gap-1.5">
                  {roles.map((role) => (
                    <span
                      key={role}
                      className="text-xs px-2 py-1 rounded-md bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 font-semibold"
                    >
                      {formatRole(role)}
                    </span>
                  ))}
                </span>
              </p>
            )}
            <p className="flex items-center mb-3 font-light text-gray-300">
              <FaGamepad className="mr-2 text-emerald-500" /> Game Mode:
              <span className="text-white ml-2 font-semibold tracking-wide">
                {player.gameMode === "default" ? "Normal" : player.gameMode}
              </span>
            </p>
            <p className="flex items-center mb-3 font-light text-gray-300">
              <GiSwordsEmblem className="mr-2 text-emerald-500" /> Total Level:
              <span className="text-white ml-2 font-semibold tracking-wide">
                {Object.values(player.skillExperiences).reduce(
                  (sum, exp) => sum + getLevel(exp),
                  0,
                )}
                /2520
              </span>
            </p>
            <p className="flex items-center mb-3 font-light text-gray-300">
              <FaTrophy className="mr-2 text-emerald-500" /> Rank:
              <span className="text-white ml-2 font-semibold tracking-wide">
                {isFetchingLeaderboard ? (
                  <span className="inline-block w-16 h-4 bg-white/10 rounded animate-pulse" />
                ) : leaderboardProfile?.totalLevelResult?.rank !== undefined ? (
                  `#${leaderboardProfile.totalLevelResult.rank.toLocaleString()}`
                ) : (
                  "Unranked"
                )}
              </span>
            </p>
            {creationDate && (
              <p className="flex items-center mb-3 font-light text-gray-300">
                <FaCalendarAlt className="mr-2 text-emerald-500" /> Created:
                <span className="text-white ml-2 font-semibold tracking-wide">
                  {creationDate}
                </span>
              </p>
            )}
            <p className="flex items-center mb-3 font-light text-gray-300">
              <GiAlarmClock className="mr-2 text-emerald-500" /> Time Offline:
              <span className="text-white ml-2 font-semibold tracking-wide">
                {player.hoursOffline !== undefined ? (
                  <>
                    {Math.floor(player.hoursOffline)}h{" "}
                    {Math.round((player.hoursOffline % 1) * 60)}m
                  </>
                ) : (
                  "Unknown"
                )}
              </span>
            </p>
            <p className="flex items-center font-light text-gray-300">
              <GiWoodAxe className="mr-2 text-emerald-500" /> Last Task:
              <span
                style={{ textTransform: "capitalize" }}
                className="text-white ml-2 font-semibold tracking-wide"
              >
                {player.taskNameOnLogout
                  ? player.taskNameOnLogout.replace(/_/g, " ")
                  : "Unknown"}
              </span>
            </p>
          </div>

          <div
            className="bg-white/5 p-6 rounded-2xl border-2 border-white/10 backdrop-blur-md shadow-xl cursor-pointer hover:bg-white/10 hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group"
            onClick={() => setIsModalOpen(true)}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors">
                Clan Info
              </h2>
              <FaInfoCircle className="text-xl text-emerald-400 group-hover:scale-110 transition-transform" />
            </div>
            <p className="flex items-center mb-3 font-light text-gray-300">
              <FaShieldAlt className="mr-2 text-emerald-500" /> Clan:
              <span className="text-white ml-2 font-semibold tracking-wide group-hover:text-emerald-300 transition-colors">
                {clanName}
              </span>
            </p>
            {clanJoinDate && (
              <p className="flex items-center mb-3 font-light text-gray-300">
                <FaCalendarAlt className="mr-2 text-emerald-500" /> Joined:
                <span className="text-white ml-2 font-semibold tracking-wide">
                  {clanJoinDate}
                </span>
              </p>
            )}
            <p className="flex items-center font-light text-gray-300">
              <FaUsers className="mr-2 text-emerald-500" /> Members:
              <span className="text-white ml-2 font-semibold tracking-wide group-hover:text-emerald-300 transition-colors">
                {memberCount}/20
              </span>
            </p>
          </div>
        </div>

        <div className="col-span-1 md:col-span-2 xl:col-span-2">
          <div className="bg-white/5 p-6 rounded-2xl border-2 border-white/10 h-full backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group">
            <h2 className="text-2xl mb-6 font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors">
              Equipment
            </h2>
            <EquipmentDisplay equipment={player.equipment} />
          </div>
        </div>
      </div>

      <div className="space-y-6 mt-6">
        <div className="bg-white/5 p-6 rounded-2xl border-2 border-white/10 backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300">
          <h2 className="text-2xl mb-6 font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 hover:text-teal-400 transition-colors">
            PvM Stats
          </h2>
          <PvmStatsDisplay stats={player.pvmStats} />
        </div>

        <div className="bg-white/5 p-6 rounded-2xl border-2 border-white/10 backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group">
          <h2 className="text-2xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors">
            Skills
          </h2>
          <p className="text-gray-300 mb-6">
            Total XP:{" "}
            <span className="font-bold text-emerald-400 text-lg">
              {Math.floor(
                Object.values(player.skillExperiences).reduce(
                  (sum, xp) => sum + xp,
                  0,
                ),
              ).toLocaleString()}
            </span>
          </p>
          <SkillDisplay skills={player.skillExperiences} ranks={skillRanks} />
        </div>

        <div className="bg-white/5 p-6 rounded-2xl border-2 border-white/10 backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group">
          <h2 className="text-2xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors">
            Leaderboard
          </h2>
          {isFetchingLeaderboard && (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-9 bg-white/5 rounded-lg animate-pulse"
                />
              ))}
            </div>
          )}
          {!isFetchingLeaderboard && leaderboardProfile && (
            <LeaderboardDisplay profile={leaderboardProfile} />
          )}
          {!isFetchingLeaderboard && !leaderboardProfile && (
            <p className="text-gray-400 text-sm">
              No leaderboard data available.
            </p>
          )}
        </div>

        <div className="bg-white/5 p-6 rounded-2xl border-2 border-white/10 backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 group">
          <h2 className="text-2xl mb-4 font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 group-hover:text-teal-400 transition-colors">
            Local Market Upgrades
          </h2>
          <UpgradesDisplay upgrades={player.upgrades} />
        </div>
      </div>

      <ClanInfoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        clanName={clanName}
        memberCount={memberCount}
        clanData={
          clanData || {
            guildName: player.guildName || "No Clan",
            memberlist: [],
            minimumTotalLevelRequired: 0,
            isRecruiting: false,
            recruitmentMessage: "",
            language: "English",
          }
        }
        onSearchMember={onSearchMember}
        onSearchClan={onSearchClan}
      />
    </div>
  );
}
