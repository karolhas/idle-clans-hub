"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import UnifiedSearch from "./UnifiedSearch";

type SearchTab = "player" | "clan";

const getResultPath = (tab: SearchTab, name: string) =>
  `/${tab}/${encodeURIComponent(name)}`;

export default function SearchInterface() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<SearchTab>("player");
  const [searchQuery, setSearchQuery] = useState("");

  const playerSearches = useRecentSearches("player");
  const clanSearches = useRecentSearches("clan");
  const recent = activeTab === "player" ? playerSearches : clanSearches;

  // Old shared links look like /search?q=name&type=clan
  const linkedName = searchParams.get("q")?.trim();
  const linkedTab = searchParams.get("type") === "clan" ? "clan" : "player";

  useEffect(() => {
    if (linkedName) router.replace(getResultPath(linkedTab, linkedName));
  }, [linkedName, linkedTab, router]);

  const handleTabChange = (tab: SearchTab) => {
    setActiveTab(tab);
    setSearchQuery("");
  };

  const handleSearch = (query: string) =>
    router.push(getResultPath(activeTab, query));

  return (
    <div className="w-full">
      <UnifiedSearch
        activeTab={activeTab}
        onTabChange={handleTabChange}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSearch={handleSearch}
        isLoading={Boolean(linkedName)}
        recentSearches={recent.searches}
        onRecentSearchClick={handleSearch}
        onClearHistory={recent.clear}
      />
    </div>
  );
}
