"use client";

import {
  TbCoffee,
  TbLayoutSidebarLeftCollapse,
  TbLayoutSidebarLeftExpand,
} from "react-icons/tb";
import InstallApp from "@/components/install/InstallApp";
import Liquid from "@/components/ui/Liquid";
import { railStore } from "@/lib/store/preferences";
import { COFFEE_URL } from "@/lib/site";
import { HOME, NAV_GROUPS } from "@/utils/navigation";
import Brand from "./Brand";
import NavLink from "./NavLink";

const ITEM = "ic-navitem";

export default function Sidebar() {
  return (
    <aside className="ic-side">
      <Brand />
      <nav aria-label="Main">
        <Liquid items={`.${ITEM}`} />
        <NavLink page={HOME} className={ITEM} />
        {NAV_GROUPS.map(({ title, pages }) => (
          <div key={title}>
            <p className="ic-navlabel">{title}</p>
            {pages.map((page) => (
              <NavLink
                key={page.href}
                page={page}
                className={ITEM}
               
              />
            ))}
          </div>
        ))}
      </nav>
      <div className="ic-sidefoot">
        <Liquid items={`.${ITEM}`} />
        <InstallApp className={ITEM} />
        <a
          href={COFFEE_URL}
          target="_blank"
          rel="noopener noreferrer"
          title="Buy me a coffee"
          className={ITEM}
        >
          <TbCoffee size={24} />
          <span>Buy me a coffee</span>
        </a>
        {/* Both are drawn, and CSS shows one, because the server does not know the choice */}
        <button
          type="button"
          className={`${ITEM} ic-rail-less`}
          onClick={() => railStore.set(true)}
        >
          <TbLayoutSidebarLeftCollapse size={24} />
          <span>Collapse menu</span>
        </button>
        <button
          type="button"
          title="Expand menu"
          className={`${ITEM} ic-rail-more`}
          onClick={() => railStore.set(false)}
        >
          <TbLayoutSidebarLeftExpand size={24} />
          <span>Expand menu</span>
        </button>
      </div>
    </aside>
  );
}
