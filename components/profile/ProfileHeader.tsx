"use client";

import Link from "next/link";
import { Sparks } from "@/components/ui/Effects";
import Fact from "@/components/ui/Fact";
import { useClanQuery } from "@/hooks/queries/useClanQuery";
import { CLAN_SIZE } from "@/utils/clan/clanDetails";
import { formatNumber, toSentence } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";
import {
  getAchievements,
  getProfileTier,
  type PlayerProgress,
} from "@/utils/player/achievements";
import {
  getTotalLevel,
  getTotalXp,
  MAX_TOTAL_LEVEL,
} from "@/utils/player/playerStats";
import {
  formatGameMode,
  formatLastSeen,
  formatProfileDate,
  formatTitle,
  getClanName,
  getPreviousNames,
  isOnline,
} from "@/utils/player/profileDetails";
import { getSiteRole } from "@/utils/player/tags";
import { getSearchPath } from "@/utils/search/searchPath";
import { Achievements, RoleBadge, SiteBadge, TitleBadge } from "./Badges";
import Mastery from "./Mastery";
import ProfileRing from "./ProfileRing";
import ShareButton from "./ShareButton";
import TaskPicture from "./TaskPicture";

const MODE_PICTURES: Record<string, string> = {
  ironman: "/gameimages/Ironman.png",
  group_ironman: "/gameimages/GroupIronman.png",
  groupironman: "/gameimages/GroupIronman.png",
};

const getModePicture = (mode: string) =>
  MODE_PICTURES[mode] ?? "/gameimages/prestige.png";

export default function ProfileHeader(progress: PlayerProgress) {
  const { player, skills, rank } = progress;
  const siteRole = getSiteRole(player.username);
  const title = formatTitle(player.equippedTitle) && player.equippedTitle;

  return (
    <section
      aria-label="Player"
      data-tier={getProfileTier(progress)}
      className="ic-hcard"
    >
      <div className="ic-hcard-main">
        <Sparks index={2} />
        <div className="ic-hrow">
          <ProfileRing name={player.username} />
          <div className="ic-hname">
            <h1 className="ic-h1 break-words">{player.username}</h1>
            {title && <TitleBadge title={title} />}
            {siteRole && <SiteBadge role={siteRole} />}
            {(player.roles ?? []).map((role) => (
              <RoleBadge key={role} role={role} />
            ))}
            <ShareButton type="player" name={player.username} />
          </div>
          <Achievements achievements={getAchievements(progress, player)} />
          <Mastery skills={skills} />
        </div>
      </div>

      <dl className="ic-factgrid">
        <Fact icon={getModePicture(player.gameMode)} name="Game mode">
          {formatGameMode(player.gameMode)}
        </Fact>
        <Fact
          icon="/skills/combat.png"
          name="Total level"
          note={`of ${formatNumber(MAX_TOTAL_LEVEL)}`}
        >
          {formatNumber(getTotalLevel(skills))}
        </Fact>
        <Fact
          icon={PICTURES.skills}
          name="Total XP"
          note={rank ? `#${formatNumber(rank)} in the game` : undefined}
        >
          {formatNumber(getTotalXp(skills))}
        </Fact>
        <LastSeen {...progress} />
        <Fact
          icon={<TaskPicture task={player.taskNameOnLogout} />}
          name="Last task"
        >
          {player.taskNameOnLogout
            ? toSentence(player.taskNameOnLogout)
            : "Unknown"}
        </Fact>
        <ClanFacts {...progress} />
        <PlayingSince {...progress} />
      </dl>
    </section>
  );
}

function LastSeen({ player }: PlayerProgress) {
  const isPlaying = isOnline(player);
  return (
    <Fact
      icon={isPlaying ? PICTURES.online : PICTURES.away}
      name="Last seen"
      note={
        isPlaying && player.activeServerId
          ? `server ${player.activeServerId}`
          : undefined
      }
    >
      {isPlaying && <span className="ic-live" />}
      {isPlaying ? "Online now" : formatLastSeen(player.hoursOffline)}
    </Fact>
  );
}

function ClanFacts({ player }: PlayerProgress) {
  const { data: clan } = useClanQuery(player.guildName ?? undefined);
  const icon = PICTURES.clan;

  if (!player.guildName) {
    return (
      <Fact icon={icon} name="Clan">
        No clan
      </Fact>
    );
  }

  const joinDate = formatProfileDate(player.guildJoinDate);
  return (
    <>
      <Fact
        icon={icon}
        name="Clan"
        note={
          clan?.memberlist &&
          `${clan.memberlist.length} of ${CLAN_SIZE} members`
        }
      >
        <Link
          href={getSearchPath("clan", player.guildName)}
          prefetch={false}
          className="ic-link"
        >
          {getClanName(player)}
        </Link>
      </Fact>
      {joinDate && (
        <Fact icon={PICTURES.calendar} name="Joined the clan">
          {joinDate}
        </Fact>
      )}
    </>
  );
}

function PlayingSince({ player }: PlayerProgress) {
  const creationDate = formatProfileDate(player.creationDate);
  const previousNames = getPreviousNames(player.previousNames, player.username);
  if (!creationDate && previousNames.length === 0) return null;
  return (
    <Fact
      icon={PICTURES.since}
      name="Playing since"
      note={
        previousNames.length > 0
          ? `before: ${previousNames.join(", ")}`
          : undefined
      }
    >
      {creationDate ?? "Unknown"}
    </Fact>
  );
}
