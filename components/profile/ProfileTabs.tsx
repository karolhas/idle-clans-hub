"use client";

import { useSearchParams } from "next/navigation";
import { useRef, type KeyboardEvent, type ReactNode } from "react";
import Art from "@/components/ui/Art";
import SlideMark from "@/components/ui/SlideMark";

export interface ProfileTab<T extends string = string> {
  id: T;
  title: string;
  /** Path of a game picture. */
  picture: string;
}

const PANEL_ID = "profile-panel";
const PICTURE_SIZE = 24;
const ARROW_STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

interface ProfileTabsProps<T extends string> {
  label: string;
  /** The first one is open by default. */
  tabs: readonly ProfileTab<T>[];
  /** Shown at the end of the row. */
  action?: ReactNode;
  children: (tab: T) => ReactNode;
}

/** Tabs of a profile. The open one is in the address, so it can be linked. */
export default function ProfileTabs<T extends string>({
  label,
  tabs,
  action,
  children,
}: ProfileTabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const linkedId = useSearchParams().get("tab");
  const selected = tabs.find(({ id }) => id === linkedId) ?? tabs[0];

  const open = (tab: ProfileTab<T>) => {
    const url = tab === tabs[0] ? window.location.pathname : `?tab=${tab.id}`;
    window.history.replaceState(null, "", url);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = ARROW_STEPS[event.key];
    if (!step) return;
    const next =
      (tabs.indexOf(selected) + step + tabs.length) % tabs.length;
    open(tabs[next]);
    listRef.current?.querySelectorAll("button")[next].focus();
  };

  return (
    <>
      <div className="ic-tabrow">
        <div
          ref={listRef}
          role="tablist"
          aria-label={label}
          onKeyDown={handleKeyDown}
          className="ic-tabs"
        >
          {tabs.map((tab) => {
            const isSelected = tab === selected;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={PANEL_ID}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => open(tab)}
                className="ic-tab"
              >
                {isSelected && <SlideMark group={label} />}
                <Art src={tab.picture} size={PICTURE_SIZE} />
                <span>{tab.title}</span>
              </button>
            );
          })}
        </div>
        {action}
      </div>
      <div
        key={selected.id}
        id={PANEL_ID}
        role="tabpanel"
        aria-label={selected.title}
        className="ic-stack ic-enter"
      >
        {children(selected.id)}
      </div>
    </>
  );
}
