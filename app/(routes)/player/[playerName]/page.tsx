"use client";

import { useParams } from "next/navigation";
import PlayerProfile from "@/components/profile/PlayerProfile";
import ProfilePage from "@/components/profile/ProfilePage";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";

export default function PlayerPage() {
  const params = useParams<{ playerName: string }>();
  const searchedName = decodeURIComponent(params.playerName);
  const { data: player, error } = usePlayerQuery(searchedName);

  return (
    <ProfilePage
      type="player"
      searchedName={searchedName}
      loadedName={player?.username}
      error={error}
    >
      {player && <PlayerProfile player={player} />}
    </ProfilePage>
  );
}
