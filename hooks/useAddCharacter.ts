"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { fetchPlayerProfile } from "@/lib/api/apiService";
import { saveCharacter } from "@/lib/store/characters";
import { getClanName } from "@/utils/player/profileDetails";

/** Field for the player's own name; saves it only when the game knows it. */
export function useAddCharacter(onAdd: () => void) {
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = async () => {
    const typedName = name.trim();
    if (!typedName || isPending) return;

    setIsPending(true);
    setError(null);
    try {
      const player = await fetchPlayerProfile(typedName);
      queryClient.setQueryData(["player", player.username], player);
      saveCharacter({
        name: player.username,
        clan: getClanName(player),
      });
      setName("");
      onAdd();
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setIsPending(false);
    }
  };

  return { name, setName, add, isPending, error };
}
