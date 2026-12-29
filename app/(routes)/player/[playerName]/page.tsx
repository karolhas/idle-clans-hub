"use client";

import { useParams, useRouter } from "next/navigation";
import ProfileSearchPage from "@/components/search/ProfileSearchPage";
import SearchResults from "@/components/search/SearchResults";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { getSearchPath } from "@/utils/search/searchPath";

export default function PlayerPage() {
  const router = useRouter();
  const params = useParams<{ playerName: string }>();
  const playerName = decodeURIComponent(params.playerName);
  const { data: player, isLoading, error } = usePlayerQuery(playerName);

  return (
    <ProfileSearchPage
      type="player"
      name={playerName}
      loadedName={player?.username}
      isLoading={isLoading}
    >
      {(player || error) && (
        <div className="mt-8">
          <SearchResults
            player={player}
            error={error?.message}
            onSearchMember={(name) => router.push(getSearchPath("player", name))}
          />
        </div>
      )}
    </ProfileSearchPage>
  );
}
