"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import SearchForm from "@/components/search/SearchForm";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import { isNotFound } from "@/lib/api/http";
import type { SearchTab } from "@/utils/search/searchPath";

const SKELETON_CARDS = 9;

interface ProfilePageProps {
  /** What this page shows. */
  type: SearchTab;
  /** Name from the address. */
  searchedName: string;
  /** Name from the loaded profile, saved in the recent searches. */
  loadedName?: string;
  error: Error | null;
  children: ReactNode;
}

/** Profile of a player or a clan, or what to do when there is none. */
export default function ProfilePage({
  type,
  searchedName,
  loadedName,
  error,
  children,
}: ProfilePageProps) {
  const { add: addRecentSearch } = useRecentSearches(type);

  useEffect(() => {
    if (loadedName) addRecentSearch(loadedName);
  }, [loadedName, addRecentSearch]);

  if (error) {
    const isMissing = isNotFound(error);
    return (
      <>
        <EmptyState
          picture={isMissing ? "name" : "offline"}
          title={error.message}
          isError
        >
          Nothing was loaded for the name “{searchedName}”.{" "}
          {isMissing
            ? "Names have to match the game exactly."
            : "Try again in a moment."}
        </EmptyState>
        <SearchForm initialTab={type} />
      </>
    );
  }

  const skeleton = <ProfileSkeleton label={`Loading the ${type}`} />;
  if (!loadedName) return skeleton;
  // The open tab is in ?tab=, which only the browser knows
  return <Suspense fallback={skeleton}>{children}</Suspense>;
}

/** Shape of a profile while it loads. */
function ProfileSkeleton({ label }: { label: string }) {
  return (
    <>
      <Skeleton label={label} height={300} />
      <Skeleton height={46} width="60%" />
      <div className="ic-pgrid">
        {Array.from({ length: SKELETON_CARDS }, (_, index) => (
          <Skeleton key={index} height={132} />
        ))}
      </div>
    </>
  );
}
