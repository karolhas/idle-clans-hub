"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import UnifiedSearch from "./UnifiedSearch";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import { useSearchStore } from "@/lib/store/searchStore";
import { getSearchPath, type SearchTab } from "@/utils/search/searchPath";

interface ProfileSearchPageProps {
  /** What this page shows. */
  type: SearchTab;
  /** Name from the address. */
  name: string;
  /** Name from the loaded profile, saved in the recent searches. */
  loadedName?: string;
  isLoading: boolean;
  children: ReactNode;
}

/** Search box with the found player or clan below it. */
export default function ProfileSearchPage({
  type,
  name,
  loadedName,
  isLoading,
  children,
}: ProfileSearchPageProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SearchTab>(type);
  const store = useSearchStore();
  const { setPlayerSearchQuery, setClanSearchQuery } = store;

  const recentSearches = {
    player: useRecentSearches("player"),
    clan: useRecentSearches("clan"),
  };
  const queries = {
    player: store.playerSearchQuery,
    clan: store.clanSearchQuery,
  };
  const setters = { player: setPlayerSearchQuery, clan: setClanSearchQuery };
  const setPageQuery = setters[type];
  const addRecentSearch = recentSearches[type].add;

  useEffect(() => {
    setPageQuery(name);
  }, [name, setPageQuery]);

  useEffect(() => {
    if (loadedName) addRecentSearch(loadedName);
  }, [loadedName, addRecentSearch]);

  const openProfile = (query: string) =>
    router.push(getSearchPath(activeTab, query));

  const handleTabChange = (tab: SearchTab) => {
    setActiveTab(tab);
    // The other tab has its own page, so go back to what was open there
    if (tab !== type && queries[tab]) {
      router.push(getSearchPath(tab, queries[tab]));
    }
  };

  return (
    <main className="min-h-screen bg-[#031111] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <UnifiedSearch
          activeTab={activeTab}
          onTabChange={handleTabChange}
          searchQuery={queries[activeTab]}
          setSearchQuery={setters[activeTab]}
          onSearch={openProfile}
          isLoading={isLoading}
          recentSearches={recentSearches[activeTab].searches}
          onRecentSearchClick={openProfile}
          onClearHistory={recentSearches[activeTab].clear}
        />

        {activeTab === type && children}
      </div>
    </main>
  );
}
