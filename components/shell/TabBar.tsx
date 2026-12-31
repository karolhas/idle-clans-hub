"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { TbCalculator, TbHome, TbMenu2, TbSearch, TbTags } from "react-icons/tb";
import { getActivePage, NAV_GROUPS } from "@/utils/navigation";

const MenuSheet = dynamic(() => import("./MenuSheet"), { ssr: false });

const TABS = [
  { title: "Home", href: "/", icon: TbHome, group: null },
  {
    title: "Search",
    href: "/search",
    icon: TbSearch,
    group: "Players and clans",
  },
  {
    title: "Tools",
    href: "/calculator",
    icon: TbCalculator,
    group: "Calculators",
  },
  { title: "Market", href: "/market", icon: TbTags, group: "Market" },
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
        {TABS.map(({ title, href, icon: Icon, group }) => (
          <Link
            key={href}
            href={href}
            aria-current={
              activePage === href || isInGroup(activePage, group)
                ? "page"
                : undefined
            }
          >
            <Icon size={22} />
            {title}
          </Link>
        ))}
        <button
          type="button"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <TbMenu2 size={22} />
          More
        </button>
      </nav>
      {isMenuOpen && <MenuSheet onClose={() => setIsMenuOpen(false)} />}
    </>
  );
}
