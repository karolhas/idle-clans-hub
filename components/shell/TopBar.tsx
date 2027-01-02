"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { TbSearch } from "react-icons/tb";
import CountUp from "@/components/ui/CountUp";
import { useServerInfoQuery } from "@/hooks/queries/useServerInfoQuery";
import Brand from "./Brand";
import CharacterMenu from "./CharacterMenu";
import Popover from "./Popover";
import ThemePicker from "./ThemePicker";

// The dialog brings the list of all items, so it loads on the first use
const SearchDialog = dynamic(() => import("./SearchDialog"), { ssr: false });

const THEME_PANEL_WIDTH = 400;

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

export default function TopBar() {
  const { data: onlinePlayers } = useServerInfoQuery();
  const [isSearching, setIsSearching] = useState(false);
  const closeSearch = useCallback(() => setIsSearching(false), []);

  useEffect(() => {
    const openWithSlash = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.ctrlKey || event.metaKey) return;
      if (isTyping(event.target)) return;
      event.preventDefault();
      setIsSearching(true);
    };
    document.addEventListener("keydown", openWithSlash);
    return () => document.removeEventListener("keydown", openWithSlash);
  }, []);

  return (
    <header className="ic-top">
      <Brand />
      <div className="ic-search">
        <TbSearch size={20} />
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setIsSearching(true)}
          className="ic-input"
        >
          Search players, clans and items
        </button>
        <span className="ic-kbd" aria-hidden="true">
          /
        </span>
      </div>
      <p className="ic-online" title="Players online in the game">
        <i />
        <span>
          <b>{onlinePlayers ? <CountUp value={onlinePlayers} /> : "…"}</b>
          <span> online</span>
        </span>
      </p>
      <Popover
        label="Change theme"
        button={<span className="ic-themegem" />}
        buttonClassName="ic-iconbtn"
        width={THEME_PANEL_WIDTH}
      >
        {() => (
          <>
            <div className="px-2 pb-3 pt-2">
              <h2 className="ic-h3">Theme</h2>
              <p className="ic-small ic-muted">
                Named after the gemstones in the game. Saved in this browser.
              </p>
            </div>
            <ThemePicker />
          </>
        )}
      </Popover>
      <CharacterMenu />
      {isSearching && <SearchDialog onClose={closeSearch} />}
    </header>
  );
}
