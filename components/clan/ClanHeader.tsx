import { Achievements } from "@/components/profile/Badges";
import Mastery from "@/components/profile/Mastery";
import ProfileRing from "@/components/profile/ProfileRing";
import ShareButton from "@/components/profile/ShareButton";
import { Sparks } from "@/components/ui/Effects";
import Fact from "@/components/ui/Fact";
import type { ClanData } from "@/types/clan.types";
import { CLAN_SIZE, getClanHouse } from "@/utils/clan/clanDetails";
import { formatNumber } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";
import {
  getAchievements,
  getProfileTier,
  type Progress,
} from "@/utils/player/achievements";
import {
  getTotalLevel,
  getTotalXp,
  MAX_TOTAL_LEVEL,
} from "@/utils/player/playerStats";
import {
  formatProfileDate,
  getPreviousNames,
} from "@/utils/player/profileDetails";

interface ClanHeaderProps extends Progress {
  clan: ClanData;
  name: string;
}

export default function ClanHeader({ clan, name, ...progress }: ClanHeaderProps) {
  const { skills, rank } = progress;
  const house = getClanHouse(clan.houseId);
  const previousNames = getPreviousNames(clan.previousNames, name);
  const creationDate = formatProfileDate(clan.creationDate);

  return (
    <section
      aria-label="Clan"
      data-tier={getProfileTier(progress)}
      className="ic-hcard"
    >
      <div className="ic-hcard-main">
        <Sparks index={2} />
        <div className="ic-hrow">
          <ProfileRing name={name} />
          <div className="ic-hname">
            <h1 className="ic-h1 break-words">{name}</h1>
            {clan.tag && <span className="ic-tag">{clan.tag}</span>}
            <ShareButton type="clan" name={name} />
          </div>
          <Achievements achievements={getAchievements(progress)} />
          <Mastery skills={skills} />
        </div>
      </div>

      <dl className="ic-factgrid">
        <Fact icon={PICTURES.members} name="Members">
          {clan.memberlist?.length ?? 0} of {CLAN_SIZE}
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
          note={rank ? `#${formatNumber(rank)} among clans` : undefined}
        >
          {formatNumber(getTotalXp(skills))}
        </Fact>
        <Fact
          icon={PICTURES.door}
          name="Recruiting"
          note={
            clan.minimumTotalLevelRequired
              ? `from total level ${formatNumber(clan.minimumTotalLevelRequired)}`
              : undefined
          }
        >
          {clan.isRecruiting ? "Yes" : "No"}
        </Fact>
        <Fact
          icon={house?.image ?? PICTURES.home}
          name="Clan house"
          note={house ? `+${house.boost}% XP` : undefined}
        >
          {house?.name ?? "None"}
        </Fact>
        <Fact icon={PICTURES.language} name="Language">
          {clan.language || "Any"}
        </Fact>
        {creationDate && (
          <Fact icon={PICTURES.calendar} name="Founded">
            {creationDate}
          </Fact>
        )}
        {previousNames.length > 0 && (
          <Fact icon={PICTURES.names} name="Previous names">
            {previousNames.join(", ")}
          </Fact>
        )}
      </dl>
    </section>
  );
}
