import { PICTURES } from "@/utils/pictures";
import type { GuideCategory } from "./guides-data";

/** Scenes behind the titles; their left side is dark, so that words fit there. */
export const GUIDE_COVERS: Record<GuideCategory, string> = {
  "getting-started": "/art/cover-start.webp",
  skills: "/art/cover-skills.webp",
  "combat-clans": "/art/cover-combat.webp",
  "using-the-hub": "/art/cover-hub.webp",
};

/** Guides about a skill show the picture of that skill, see getGuidePicture. */
const GUIDE_PICTURES: Record<string, string> = {
  "what-is-idle-clans": PICTURES.language,
  "beginners-guide": "/gameimages/housing.png",
  "ironman-mode-guide": "/gameimages/Ironman.png",
  "group-ironman-guide": "/gameimages/GroupIronman.png",
  "boss-hunting-guide": PICTURES.bosses,
  "raid-guide": PICTURES.raids,
  "clan-management-guide": PICTURES.clan,
  "how-to-use-xp-calculator": PICTURES.skills,
  "how-to-use-pet-calculator": PICTURES.pets,
  "how-to-use-money-makers": PICTURES.gold,
  "how-to-use-market-analytics": PICTURES.deals,
  "how-to-use-rankings": PICTURES.rankings,
};
const SKILL_GUIDE = /^([a-z]+)-guide$/;

export function getGuidePicture(slug: string): string {
  const skill = SKILL_GUIDE.exec(slug)?.[1];
  return (
    GUIDE_PICTURES[slug] ??
    (skill ? `/skills/${skill}.png` : PICTURES.guides)
  );
}
