"use client";

import { useState } from "react";
import CalculatorHeader from "@/components/calculator/CalculatorHeader";
import EmptyState from "@/components/ui/EmptyState";
import Notice from "@/components/ui/Notice";
import Skeleton from "@/components/ui/Skeleton";
import UpgradePlanner from "@/components/upgrades/UpgradePlanner";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useSavedUsername } from "@/hooks/useSavedUsername";

export default function UpgradePlannerPage() {
  const [playerName, setPlayerName] = useState("");
  const [username, setUsername] = useSavedUsername(setPlayerName);
  const { data: player, isFetching, error } = usePlayerQuery(
    playerName || undefined
  );

  return (
    <>
      <CalculatorHeader
        current="upgrades"
        title="Upgrade planner"
        player={player}
        username={username}
        onUsernameChange={setUsername}
        onSubmit={() => setPlayerName(username.trim())}
        isLoading={isFetching}
      >
        What a character can still buy from the upgrade dealership, what it
        costs and how long it takes to earn. Pick the upgrades you want and the
        Hub adds them up.
      </CalculatorHeader>

      {error && <Notice isError>{error.message}</Notice>}
      {player && <UpgradePlanner key={player.username} player={player} />}
      {!player && isFetching && (
        <Skeleton label="Loading the character" height={480} />
      )}
      {!player && !isFetching && !error && (
        <EmptyState picture="name" title="Whose upgrades do you want to see?">
          Enter a player name above and load the profile.
        </EmptyState>
      )}
    </>
  );
}
