import {
  TbDoorEnter,
  TbHome,
  TbLanguage,
  TbUsers,
  TbChartBar,
  TbSparkles,
  TbHistory,
  TbHourglass,
} from "react-icons/tb";
import { Achievements } from "@/components/profile/Badges";
import Mastery from "@/components/profile/Mastery";
import ProfileRing from "@/components/profile/ProfileRing";
import ShareButton from "@/components/profile/ShareButton";
import { Sparks } from "@/components/ui/Effects";
import Fact from "@/components/ui/Fact";
import type { ClanData } from "@/types/clan.types";
import { CLAN_SIZE, getClanHouse } from "@/utils/clan/clanDetails";
import { formatNumber } from "@/utils/format";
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

const ICON_SIZE = 21;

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
        <Fact icon={<TbUsers size={ICON_SIZE} />} name="Members">
          {clan.memberlist?.length ?? 0} of {CLAN_SIZE}
        </Fact>
        <Fact
          icon={<TbChartBar size={ICON_SIZE} />}
          name="Total level"
          note={`of ${formatNumber(MAX_TOTAL_LEVEL)}`}
        >
          {formatNumber(getTotalLevel(skills))}
        </Fact>
        <Fact
          icon={<TbSparkles size={ICON_SIZE} />}
          name="Total XP"
          note={rank ? `#${formatNumber(rank)} among clans` : undefined}
        >
          {formatNumber(getTotalXp(skills))}
        </Fact>
        <Fact
          icon={<TbDoorEnter size={ICON_SIZE} />}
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
          icon={<TbHome size={ICON_SIZE} />}
          name="Clan house"
          note={house ? `+${house.boost}% XP` : undefined}
        >
          {house?.name ?? "None"}
        </Fact>
        <Fact icon={<TbLanguage size={ICON_SIZE} />} name="Language">
          {clan.language || "Any"}
        </Fact>
        {creationDate && (
          <Fact icon={<TbHourglass size={ICON_SIZE} />} name="Founded">
            {creationDate}
          </Fact>
        )}
        {previousNames.length > 0 && (
          <Fact icon={<TbHistory size={ICON_SIZE} />} name="Previous names">
            {previousNames.join(", ")}
          </Fact>
        )}
      </dl>
    </section>
  );
}
