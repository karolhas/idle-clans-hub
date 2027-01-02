"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect } from "react";
import { SiteBadge } from "@/components/profile/Badges";
import ProfileRing from "@/components/profile/ProfileRing";
import XpGained from "@/components/profile/XpGained";
import Stage from "@/components/scene/Stage";
import CountUp from "@/components/ui/CountUp";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { usePlayerExperienceQuery } from "@/hooks/queries/usePlayerExperienceQuery";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { usePlayerProgress } from "@/hooks/usePlayerProgress";
import { isNotFound } from "@/lib/api/http";
import { forgetCharacter, updateCharacterClan } from "@/lib/store/characters";
import type { Player } from "@/types/player.types";
import { capitalize } from "@/utils/format";
import {
  getProfileTier,
  type PlayerProgress,
} from "@/utils/player/achievements";
import { getGoal } from "@/utils/player/goals";
import { getClanName } from "@/utils/player/profileDetails";
import { getSiteRole } from "@/utils/player/tags";
import { getPlayerSkillGains } from "@/utils/player/xpGained";
import { getSearchPath } from "@/utils/search/searchPath";
import BossMilestones from "./BossMilestones";
import ClanWeek from "./ClanWeek";
import GoalPanel from "./GoalPanel";
import NextRanks from "./NextRanks";
import QuickLinks from "./QuickLinks";

// Brings the data of all items, so it comes after the page
const BestGold = dynamic(() => import("./BestGold"), {
  ssr: false,
  loading: () => <Skeleton height={400} />,
});

const NextUpgrades = dynamic(() => import("./NextUpgrades"), {
  ssr: false,
  loading: () => <Skeleton height={250} />,
});

const DAY = 24;
const RING_SIZE = 88;

/** Home of the character that the player picked. */
export default function PlayerHome({ name }: { name: string | null }) {
  const { data: player, error } = usePlayerQuery(name ?? undefined);
  const progress = usePlayerProgress(player);
  const username = player?.username;
  const clan = player && getClanName(player);

  useEffect(() => {
    if (username) updateCharacterClan(username, clan);
  }, [username, clan]);

  if (error && name) {
    return (
      <EmptyState
        picture={isNotFound(error) ? "name" : "offline"}
        title={error.message}
        isError
      >
        <p className="mb-3">
          The Hub could not load {name}. If the name was changed in the game,
          remove it here and add the new one.
        </p>
        <button
          type="button"
          onClick={() => forgetCharacter(name)}
          className="ic-btn ic-btn-sm"
        >
          Remove {name}
        </button>
      </EmptyState>
    );
  }
  if (!player) return <HomeSkeleton name={name} />;

  return (
    <>
      <Header player={player} {...progress} />
      <GoalPanel skills={progress.skills} />
      <div className="ic-two">
        <XpGained player={player} isNarrow />
        <BestGold player={player} />
      </div>
      <div className="ic-two">
        <NextRanks player={player} skills={progress.skills} rank={progress.rank} />
        <NextUpgrades player={player} />
        <BossMilestones bosses={progress.bosses} />
        {player.guildName && (
          <ClanWeek
            clanName={player.guildName}
            title={clan ?? player.guildName}
            memberName={player.userId || player.username}
          />
        )}
      </div>
      <QuickLinks />
    </>
  );
}

function Header(progress: PlayerProgress) {
  const { player, skills } = progress;
  const { level } = getGoal(skills);
  const siteRole = getSiteRole(player.username);
  const profilePath = getSearchPath("player", player.username);

  return (
    <Stage isBanner>
      <header className="ic-welcome">
        <ProfileRing
          name={player.username}
          tier={getProfileTier(progress)}
          size={RING_SIZE}
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="ic-display">{player.username}</h1>
            {siteRole && <SiteBadge role={siteRole} />}
          </div>
          <p className="ic-soft mt-1">
            {player.guildName && (
              <>
                <Link
                  href={getSearchPath("clan", player.guildName)}
                  prefetch={false}
                  className="ic-link"
                >
                  {getClanName(player)}
                </Link>
                {", "}
              </>
            )}
            {level ? `next cape at level ${level}` : "every skill at level 120"}
          </p>
        </div>
      </header>
      <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-4">
        <Link href={profilePath} className="ic-btn ic-btn-primary">
          Full profile
        </Link>
        <GainToday player={player} />
      </div>
    </Stage>
  );
}

/** The first thing to know after coming back. */
function GainToday({ player }: { player: Player }) {
  const { data } = usePlayerExperienceQuery(player, DAY);
  if (!data?.totalExperience) return null;
  const [topSkill] = getPlayerSkillGains(data);
  return (
    <div>
      <p className="ic-figure-sm ic-gain">
        +<CountUp value={data.totalExperience} /> XP
      </p>
      <p className="ic-small ic-soft">
        in the last 24 hours
        {topSkill && `, most in ${capitalize(topSkill.name)}`}
      </p>
    </div>
  );
}

function HomeSkeleton({ name }: { name: string | null }) {
  return (
    <>
      <Stage isBanner>
        <p role="status" className="ic-display">
          {name ?? "Loading"}
        </p>
        <p className="ic-soft mt-1">Loading your character</p>
      </Stage>
      <Skeleton height={330} />
      <div className="ic-two">
        <Skeleton height={400} />
        <Skeleton height={400} />
      </div>
    </>
  );
}
