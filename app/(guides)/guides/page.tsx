import type { IconType } from "react-icons";
import { TbChartBar, TbFlag, TbSwords, TbTool } from "react-icons/tb";
import GuideCard from "@/components/guides/GuideCard";
import PageHeader from "@/components/ui/PageHeader";
import {
  getAllCategories,
  getGuidesByCategory,
  CATEGORY_LABELS,
  GuideCategory,
} from "@/utils/guides/guides-data";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Idle Clans Guides & Tutorials | Idle Clans Hub",
  description:
    "Comprehensive guides for Idle Clans — skill guides, beginner tutorials, boss strategies, clan management tips, and tool walkthroughs. Written by experienced players.",
};

const CATEGORY_ICONS: Record<GuideCategory, IconType> = {
  "getting-started": TbFlag,
  skills: TbChartBar,
  "combat-clans": TbSwords,
  "using-the-hub": TbTool,
};

export default function GuidesPage() {
  return (
    <>
      <PageHeader title="Guides">
        From your first hour to raids: skills, bosses, clans and trading,
        written by experienced players.
      </PageHeader>

      {getAllCategories().map((category) => {
        const Icon = CATEGORY_ICONS[category];
        return (
          <section key={category}>
            <h2 className="ic-h2 mb-4 flex items-center gap-3">
              <Icon size={24} className="text-accent-text" />
              {CATEGORY_LABELS[category]}
            </h2>
            <ul className="ic-pgrid">
              {getGuidesByCategory(category).map((guide) => (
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
