"use client";

import { useRouter } from "next/navigation";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { TbHistory, TbSearch, TbUser, TbUsersGroup } from "react-icons/tb";
import Pic from "@/components/ui/Pic";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import { useWindow } from "@/hooks/useWindow";
import { getItemImage } from "@/utils/equipmentHelper";
import { getItemSlug, getPageItems } from "@/utils/items/itemPages";
import { HOME, NAV_GROUPS } from "@/utils/navigation";
import { getSearchPath } from "@/utils/search/searchPath";

const MAX_ITEMS = 5;
const MAX_PAGES = 4;

interface Result {
  title: string;
  description: string;
  href: string;
  picture: ReactNode;
}

interface ResultGroup {
  title: string;
  results: Result[];
}

const PAGES = [
  { ...HOME, group: "" },
  ...NAV_GROUPS.flatMap(({ title, pages }) =>
    pages.map((page) => ({ ...page, group: title }))
  ),
];

const hasAllWords = (text: string, words: string[]) =>
  words.every((word) => text.toLowerCase().includes(word));

const findResults = (query: string): ResultGroup[] => {
  const name = query.trim();
  if (!name) return [];
  const words = name.toLowerCase().split(/\s+/);

  const items = getPageItems()
    .filter((item) => hasAllWords(item.name, words))
    .slice(0, MAX_ITEMS)
    .map((item) => ({
      title: item.name,
      description: "Prices, offers and recipes",
      href: `/items/${getItemSlug(item)}`,
      picture: <Pic src={getItemImage(item)} size={32} />,
    }));

  const pages = PAGES.filter((page) => hasAllWords(page.title, words))
    .slice(0, MAX_PAGES)
    .map(({ title, group, description, href, picture }) => ({
      title,
      description: group || description,
      href,
      picture: <Pic src={picture} size={32} />,
    }));

  const people = {
      title: "Players and clans",
      results: [
        {
          title: `Player ${name}`,
          description: "Open the profile with this exact name",
          href: getSearchPath("player", name),
          picture: <TbUser size={22} />,
        },
        {
          title: `Clan ${name}`,
          description: "Open the clan with this exact name",
          href: getSearchPath("clan", name),
          picture: <TbUsersGroup size={22} />,
        },
      ],
  };
  const itemGroup = { title: "Items", results: items };
  // Enter opens the first result, so an item that is being typed goes first
  const isItemName = items.some(({ title }) =>
    title.toLowerCase().startsWith(name.toLowerCase())
  );

  return [
    ...(isItemName ? [itemGroup, people] : [people, itemGroup]),
    { title: "Pages", results: pages },
  ].filter(({ results }) => results.length > 0);
};

/** Search over the page: players, clans, items and pages of the Hub. */
export default function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const { searches: recentPlayers } = useRecentSearches("player");
  const { searches: recentClans } = useRecentSearches("clan");
  useWindow(dialogRef, onClose);

  const recent: Result[] = [
    ...recentPlayers.map((name) => ({ name, tab: "player" as const })),
    ...recentClans.map((name) => ({ name, tab: "clan" as const })),
  ].map(({ name, tab }) => ({
    title: name,
    description: tab === "player" ? "Player" : "Clan",
    href: getSearchPath(tab, name),
    picture: <TbHistory size={22} />,
  }));

  const groups = query.trim()
    ? findResults(query)
    : [{ title: "Recent searches", results: recent }].filter(
        ({ results }) => results.length > 0
      );
  const results = groups.flatMap((group) => group.results);

  const open = (href: string) => {
    onClose();
    router.push(href);
  };

  const select = (index: number) => {
    setSelected(index);
    listRef.current
      ?.querySelector(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (results.length === 0) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      select((selected + step + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      open(results[selected].href);
    }
  };

  return createPortal(
    <>
      <div className="ic-scrim" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="ic-dialog"
      >
        <div className="ic-search">
          <TbSearch size={22} />
          <input
            autoFocus
            className="ic-input"
            type="search"
            role="combobox"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={
              results.length > 0 ? `${listId}-${selected}` : undefined
            }
            aria-label="Search players, clans and items"
            placeholder="Search players, clans and items"
            autoComplete="off"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={handleKeyDown}
          />
          <span className="ic-kbd ic-hide-sm" style={{ right: 20 }}>
            Esc
          </span>
        </div>

        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label="Results"
          className="ic-dialog-body"
        >
          {groups.map((group) => (
            <div key={group.title} role="group" aria-label={group.title}>
              <p className="ic-reslabel">{group.title}</p>
              {group.results.map((result) => {
                const index = results.indexOf(result);
                return (
                  <div key={result.href} className="px-2">
                    <button
                      type="button"
                      id={`${listId}-${index}`}
                      data-index={index}
                      role="option"
                      aria-selected={index === selected}
                      tabIndex={-1}
                      onMouseMove={() => setSelected(index)}
                      onClick={() => open(result.href)}
                      className="ic-popitem"
                    >
                      <span className="flex w-8 flex-none justify-center text-ink-soft">
                        {result.picture}
                      </span>
                      <span className="min-w-0">
                        <span className="ic-strong block truncate leading-5">
                          {result.title}
                        </span>
                        <span className="ic-cap ic-muted">
                          {result.description}
                        </span>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          ))}
          {groups.length === 0 && (
            <p className="ic-small ic-muted px-5 pb-3 pt-4">
              Type the exact name of a player or a clan, or part of an item
              name.
            </p>
          )}
        </div>

        <p className="ic-cap ic-muted ic-hide-sm flex gap-5 border-t border-line px-5 py-3">
          <span>
            <span className="ic-kbd">Enter</span> open
          </span>
          <span>
            <span className="ic-kbd">↑ ↓</span> choose
          </span>
        </p>
      </div>
    </>,
    document.body
  );
}
