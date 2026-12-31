"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { TbSearch } from "react-icons/tb";
import Segmented from "@/components/ui/Segmented";
import { getSearchPath, type SearchTab } from "@/utils/search/searchPath";

const TABS: { value: SearchTab; label: string }[] = [
  { value: "player", label: "Player" },
  { value: "clan", label: "Clan" },
];

interface SearchFormProps {
  initialTab?: SearchTab;
  onTabChange?: (tab: SearchTab) => void;
}

/** Opens the profile of a player or a clan by its exact name. */
export default function SearchForm({
  initialTab = "player",
  onTabChange,
}: SearchFormProps) {
  const router = useRouter();
  const inputId = useId();
  const [tab, setTab] = useState(initialTab);
  const [query, setQuery] = useState("");
  const fieldName = tab === "player" ? "Player name" : "Clan name";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const name = query.trim();
    if (name) router.push(getSearchPath(tab, name));
  };

  return (
    <form onSubmit={handleSubmit} className="ic-toolbar">
      <Segmented
        label="What to search for"
        options={TABS}
        value={tab}
        onChange={(next) => {
          setTab(next);
          onTabChange?.(next);
        }}
      />
      <label htmlFor={inputId} className="ic-vh">
        {fieldName}
      </label>
      <div className="ic-search max-w-[420px] flex-[1_1_240px]">
        <TbSearch size={20} />
        <input
          id={inputId}
          type="text"
          autoComplete="off"
          placeholder={fieldName}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="ic-input"
        />
      </div>
      <button
        type="submit"
        disabled={!query.trim()}
        className="ic-btn ic-btn-primary"
      >
        Search
      </button>
    </form>
  );
}
