import type { ReactElement } from "react";
import {
  TbBoltFilled,
  TbBuildingCastle,
  TbCoin,
  TbCrownFilled,
  TbMedal,
  TbPaletteFilled,
  TbRosetteDiscountCheck,
  TbStar,
  TbSwords,
  TbTool,
  TbTrophy,
} from "react-icons/tb";
import { Sheen } from "@/components/ui/Effects";
import Pic from "@/components/ui/Pic";
import type { Achievement, AchievementKind } from "@/utils/player/achievements";
import { formatRole, formatTitle } from "@/utils/player/profileDetails";
import {
  ROLE_TIERS,
  SITE_ROLE_DETAILS,
  TITLE_TIERS,
  type SiteRole,
} from "@/utils/player/tags";

const SITE_ICONS: Record<SiteRole, ReactElement> = {
  developer: <TbCrownFilled size={16} />,
  creator: <TbBoltFilled size={16} />,
  artist: <TbPaletteFilled size={16} />,
  helper: <TbTool size={16} />,
  donator: <TbCoin size={16} />,
};

const ACHIEVEMENT_ICONS: Record<AchievementKind, ReactElement> = {
  rank: <TbTrophy size={17} />,
  mastery: <TbStar size={17} />,
  level: <TbRosetteDiscountCheck size={17} />,
  tower: <TbBuildingCastle size={17} />,
  place: <TbMedal size={17} />,
  upgrades: <TbSwords size={17} />,
};

const SHINY_ACHIEVEMENTS: AchievementKind[] = ["rank", "mastery"];

export function TitleBadge({ title }: { title: string }) {
  const key = title.toLowerCase();
  const tier = TITLE_TIERS[key];
  return (
    <span data-tier={tier ?? "green"} className="ic-badge ic-badge-title">
      <Sheen index={2} />
      {tier && <Pic src={`/titles/${key}.png`} size={26} />}
      {formatTitle(title)}
    </span>
  );
}

export function RoleBadge({ role }: { role: string }) {
  const key = role.toLowerCase();
  const tier = ROLE_TIERS[key];
  return (
    <span data-tier={tier ?? "green"} className="ic-badge">
      {tier && <Pic src={`/roles/${key}.png`} size={20} />}
      {formatRole(role)}
    </span>
  );
}

/** For people who help the game or the Hub. */
export function SiteBadge({ role }: { role: SiteRole }) {
  const { label, tier } = SITE_ROLE_DETAILS[role];
  return (
    <span data-tier={tier} className="ic-badge ic-badge-site">
      <Sheen index={1} />
      {SITE_ICONS[role]}
      {label}
    </span>
  );
}

export function Achievements({ achievements }: { achievements: Achievement[] }) {
  if (achievements.length === 0) return null;
  return (
    <ul aria-label="Achievements" className="ic-badges">
      {achievements.map(({ kind, title, tier }) => (
        <li key={kind} data-tier={tier} className="ic-badge">
          {SHINY_ACHIEVEMENTS.includes(kind) && <Sheen index={3} />}
          {ACHIEVEMENT_ICONS[kind]}
          {title}
        </li>
      ))}
    </ul>
  );
}
