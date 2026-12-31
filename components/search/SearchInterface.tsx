"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import { getSearchPath, type SearchTab } from "@/utils/search/searchPath";
import RecentNames from "./RecentNames";
import SearchForm from "./SearchForm";

export default function SearchInterface() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<SearchTab>("player");
  const recentSearches = {
    player: useRecentSearches("player"),
    clan: useRecentSearches("clan"),
  };
  const { searches, clear } = recentSearches[tab];

  // Old shared links look like /search?q=name&type=clan
  const linkedName = searchParams.get("q")?.trim();
  const linkedTab = searchParams.get("type") === "clan" ? "clan" : "player";

  useEffect(() => {
    if (linkedName) router.replace(getSearchPath(linkedTab, linkedName));
  }, [linkedName, linkedTab, router]);

  return (
    <>
      <SearchForm onTabChange={setTab} />
      <RecentNames
        title={tab === "player" ? "Recent players" : "Recent clans"}
        names={searches}
        onPick={(name) => router.push(getSearchPath(tab, name))}
        onClear={clear}
      />
    </>
  );
}
