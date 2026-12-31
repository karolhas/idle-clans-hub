"use client";

import { useState } from "react";
import CalculatorHeader from "@/components/calculator/CalculatorHeader";
import CombatCalculator from "@/components/calculator/CombatCalculator";
import Notice from "@/components/ui/Notice";
import { useClanQuery } from "@/hooks/queries/useClanQuery";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useSavedUsername } from "@/hooks/useSavedUsername";

export default function CombatCalculatorPage() {
  const [playerName, setPlayerName] = useState("");
  const [username, setUsername] = useSavedUsername(setPlayerName);

  const {
    data: player,
    isFetching,
    error,
  } = usePlayerQuery(playerName || undefined);
  const clan = useClanQuery(player?.guildName ?? undefined);

  return (
    <>
      <CalculatorHeader
        current="combat"
        title="Combat calculator"
        player={player}
        username={username}
        onUsernameChange={setUsername}
        onSubmit={() => setPlayerName(username.trim())}
        isLoading={isFetching || clan.isLoading}
      >
        The enemies that give your gear the most XP or gold per hour. Load your
        profile, then swap any item to see what changes. Results are averages
        for fighting alone, without Kronos, clan bosses and invocation rituals.
      </CalculatorHeader>

      {error && <Notice isError>{error.message}</Notice>}
      {clan.error && (
        <Notice>
          Your clan did not load, so clan upgrades are not filled in.
        </Notice>
      )}

      {/* The key drops values typed for the previous player */}
      <CombatCalculator
        key={player?.username ?? ""}
        player={player}
        clan={clan.data}
      />
    </>
  );
}
