"use client";

import { useEffect, useState } from "react";
import { getActiveCharacter } from "@/lib/store/characters";
import {
  readTypedUsername,
  saveTypedUsername,
} from "@/lib/store/typedUsername";

/**
 * Player name shared by the calculators. onRestore gets the last one used, or
 * the player's own character.
 */
export function useSavedUsername(onRestore: (name: string) => void) {
  const [username, setUsername] = useState("");

  useEffect(() => {
    if (!username) return;
    const timeout = setTimeout(() => saveTypedUsername(username), 500);
    return () => clearTimeout(timeout);
  }, [username]);

  useEffect(() => {
    const savedName = readTypedUsername() ?? getActiveCharacter();
    if (!savedName) return;
    // Saved data can only be read in the browser, after the first render
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUsername(savedName);
    onRestore(savedName);
  }, []);

  return [username, setUsername] as const;
}
