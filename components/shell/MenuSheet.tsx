"use client";

import { useRef } from "react";
import { createPortal } from "react-dom";
import { TbCoffee, TbX } from "react-icons/tb";
import InstallApp from "@/components/install/InstallApp";
import { useWindow } from "@/hooks/useWindow";
import { COFFEE_URL } from "@/lib/site";
import { NAV_GROUPS, type NavPage } from "@/utils/navigation";
import { PICTURES } from "@/utils/pictures";
import NavLink from "./NavLink";
import ThemePicker from "./ThemePicker";

const ITEM = "ic-popitem ic-strong";

const ABOUT: NavPage = {
  title: "About",
  description: "",
  href: "/about",
  picture: PICTURES.clan,
  tint: "blue",
};

/** The whole menu on a phone, opened from the bottom bar. */
export default function MenuSheet({ onClose }: { onClose: () => void }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  useWindow(sheetRef, onClose);

  return createPortal(
    <>
      <div className="ic-scrim" />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabIndex={-1}
        className="ic-sheet outline-none"
      >
        <div className="flex items-center justify-between pl-3 pt-1">
          <h2 className="ic-h2">Menu</h2>
          <button
            type="button"
            aria-label="Close the menu"
            onClick={onClose}
            className="ic-iconbtn"
          >
            <TbX size={22} />
          </button>
        </div>
        <nav aria-label="All pages">
          {NAV_GROUPS.map(({ title, pages }) => (
            <section key={title}>
              <h3 className="ic-reslabel !px-3">{title}</h3>
              <div className="grid grid-cols-2 gap-x-1">
                {pages.map((page) => (
                  <NavLink
                    key={page.href}
                    page={page}
                    pictureSize={28}
                    className={ITEM}
                    onClick={onClose}
                  />
                ))}
              </div>
            </section>
          ))}
          <section>
            <h3 className="ic-reslabel !px-3">More</h3>
            <div className="grid grid-cols-2 gap-x-1">
              <NavLink
                page={ABOUT}
                pictureSize={28}
                className={ITEM}
                onClick={onClose}
              />
              <a
                href={COFFEE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={ITEM}
              >
                <TbCoffee size={28} />
                <span>Buy me a coffee</span>
              </a>
              <InstallApp className={ITEM} />
            </div>
          </section>
        </nav>
        <section>
          <h3 className="ic-reslabel !px-3 !pb-2">Theme</h3>
          <ThemePicker />
        </section>
      </div>
    </>,
    document.body
  );
}
