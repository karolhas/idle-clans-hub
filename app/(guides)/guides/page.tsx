import GuideCard from "@/components/guides/GuideCard";
import GuideCover from "@/components/guides/GuideCover";
import Art from "@/components/ui/Art";
import PageHeader from "@/components/ui/PageHeader";
import {
  getAllCategories,
  getGuidesByCategory,
  CATEGORY_LABELS,
  GuideCategory,
} from "@/utils/guides/guides-data";
import { PICTURES } from "@/utils/pictures";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Idle Clans Guides & Tutorials | Idle Clans Hub",
  description:
    "Comprehensive guides for Idle Clans — skill guides, beginner tutorials, boss strategies, clan management tips, and tool walkthroughs. Written by experienced players.",
};

const CATEGORY_PICTURES: Record<GuideCategory, string> = {
  "getting-started": "/gameimages/guide_v2.png",
  skills: PICTURES.skills,
  "combat-clans": PICTURES.combat,
  "using-the-hub": "/gameimages/toolbelt.png",
};

export default function GuidesPage() {
  return (
    <>
      <PageHeader title="Guides">
        From your first hour to raids: skills, bosses, clans and trading,
        written by experienced players.
      </PageHeader>

      {getAllCategories().map((category, index) => {
        const guides = getGuidesByCategory(category);
        return (
          <section key={category}>
            <GuideCover category={category} isFirst={index === 0} className="mb-4">
              <Art src={CATEGORY_PICTURES[category]} size={48} />
              <h2 className="ic-h1">{CATEGORY_LABELS[category]}</h2>
              <p className="ic-soft">{guides.length} guides</p>
            </GuideCover>
            <ul className="ic-pgrid">
              {guides.map((guide) => (
                <li key={guide.slug}>
                  <GuideCard guide={guide} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
