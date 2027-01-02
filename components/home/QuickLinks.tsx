"use client";

import dynamic from "next/dynamic";
import Art from "@/components/ui/Art";
import IntentLink from "@/components/ui/IntentLink";
import Liquid, { LiquidFilter } from "@/components/ui/Liquid";
import { NAV_GROUPS, type NavPage } from "@/utils/navigation";

const CrystalGround = dynamic(
  () => import("@/components/scene/CrystalGround"),
  { ssr: false }
);

const PICTURE_SIZE = 44;
/** The longest list goes first, so that the picture has room beside it. */
const GROUPS = [...NAV_GROUPS].sort((a, b) => b.pages.length - a.pages.length);

/** Every page of the Hub in one card, over a ground with crystals. */
export default function QuickLinks() {
  return (
    <nav aria-label="Pages of the Hub" className="ic-links">
      <div aria-hidden="true" className="sc ic-links-picture">
        <CrystalGround />
      </div>
      <LiquidFilter />
      {GROUPS.map(({ title, pages }) => (
        <section key={title}>
          <h2 className="ic-h3">{title}</h2>
          <div className="ic-links-column">
            <Liquid items=".ic-quicklink" />
            {pages.map((page) => (
              <QuickLink key={page.href} {...page} />
            ))}
          </div>
        </section>
      ))}
    </nav>
  );
}

const QuickLink = ({ href, title, description, picture }: NavPage) => (
  <IntentLink href={href} className="ic-quicklink">
    <Art src={picture} size={PICTURE_SIZE} />
    <span>
      <span className="ic-strong block">{title}</span>
      <span className="ic-cap ic-soft block">{description}</span>
    </span>
  </IntentLink>
);
