"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { TbMenu2 } from "react-icons/tb";
import Art from "@/components/ui/Art";
import SlideMark from "@/components/ui/SlideMark";
import { getActivePage, NAV_GROUPS } from "@/utils/navigation";
import { PICTURES } from "@/utils/pictures";

const MenuSheet = dynamic(() => import("./MenuSheet"), { ssr: false });

const TABS = [
  { title: "Home", href: "/", picture: PICTURES.home, group: null },
  {
    title: "Search",
    href: "/search",
    picture: PICTURES.search,
    group: "Players and clans",
  },
  {
    title: "Tools",
    href: "/calculator",
    picture: PICTURES.skills,
    group: "Calculators",
  },
  {
    title: "Market",
    href: "/market",
    picture: PICTURES.deals,
    group: "Market",
  },
];

const isInGroup = (activePage: string | undefined, group: string | null) =>
  NAV_GROUPS.some(
    ({ title, pages }) =>
      title === group && pages.some(({ href }) => href === activePage)
  );

/** Bottom bar on phones; the rest of the menu opens from "More". */
export default function TabBar() {
  const activePage = getActivePage(usePathname());
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <>
      <nav aria-label="Main" className="ic-tabbar">
        {TABS.map(({ title, href, picture, group }) => {
          const isActive = activePage === href || isInGroup(activePage, group);
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && <SlideMark group="bottom bar" />}
              <Art src={picture} size={26} />
              <span>{title}</span>
            </Link>
          );
        })}
        <button
          type="button"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <TbMenu2 size={26} />
          <span>More</span>
        </button>
      </nav>
      {isMenuOpen && <MenuSheet onClose={() => setIsMenuOpen(false)} />}
    </>
  );
}
