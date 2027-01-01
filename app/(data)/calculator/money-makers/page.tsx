"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import CalculatorHeader from "@/components/calculator/CalculatorHeader";
import MoneyMakers from "@/components/calculator/MoneyMakers";
import Notice from "@/components/ui/Notice";
import { useClanQuery } from "@/hooks/queries/useClanQuery";
import { usePlayerQuery } from "@/hooks/queries/usePlayerQuery";
import { useSavedUsername } from "@/hooks/useSavedUsername";
import type { Player, PlayerClan } from "@/types/player.types";

export default function MoneyMakersPage() {
  const [playerName, setPlayerName] = useState("");
  const [username, setUsername] = useSavedUsername(setPlayerName);

  const {
    data: profile,
    isFetching,
    error,
  } = usePlayerQuery(playerName || undefined);
  const clan = useClanQuery(profile?.guildName ?? undefined);

  const player = useMemo<Player | undefined>(
    () =>
      profile && {
        ...profile,
        clan: (clan.data as unknown as PlayerClan) ?? {},
      },
    [profile, clan.data]
  );

  return (
    <>
      <CalculatorHeader
        current="money"
        title="Money makers"
        player={player}
        username={username}
        onUsernameChange={setUsername}
        onSubmit={() => setPlayerName(username.trim())}
        isLoading={isFetching || clan.isLoading}
      >
        The skilling tasks that earn the most gold per hour right now: the loot
        minus the materials, at the usual market price of the last 24 hours and
        after the 1% tax. More in the{" "}
        <Link href="/guides/how-to-use-money-makers" className="ic-link">
          money makers guide
        </Link>
        .
      </CalculatorHeader>

      {error && <Notice isError>{error.message}</Notice>}
      {clan.error && (
        <Notice>Your clan did not load, so clan bonuses are not counted.</Notice>
      )}

      {/* The key applies the game mode of the new player */}
      <MoneyMakers key={player?.username ?? ""} player={player} />
    </>
  );
}
