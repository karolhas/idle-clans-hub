"use client";

import { useEffect, useState } from "react";
import { getActiveCharacter } from "@/lib/store/characters";

const USERNAME_KEY = "idleclans_calculator_username";
const USERNAME_MAX_AGE = 5 * 60 * 1000;

function readSavedUsername(): string | null {
  try {
    const saved = JSON.parse(localStorage.getItem(USERNAME_KEY) ?? "null");
    if (
      typeof saved?.value === "string" &&
      Date.now() - saved.timestamp < USERNAME_MAX_AGE
    ) {
      return saved.value;
    }
  } catch {
    // broken data is removed below
  }
  localStorage.removeItem(USERNAME_KEY);
  return null;
}

/**
 * Player name shared by the calculators. onRestore gets the last one used, or
 * the player's own character.
 */
export function useSavedUsername(onRestore: (name: string) => void) {
  const [username, setUsername] = useState("");

  useEffect(() => {
    if (!username) return;
    const timeout = setTimeout(() => {
      localStorage.setItem(
        USERNAME_KEY,
        JSON.stringify({ value: username, timestamp: Date.now() })
      );
    }, 500);
    return () => clearTimeout(timeout);
  }, [username]);

  useEffect(() => {
    const savedName = readSavedUsername() ?? getActiveCharacter();
    if (!savedName) return;
    // Saved data can only be read in the browser, after the first render
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUsername(savedName);
    onRestore(savedName);
  }, []);

  return [username, setUsername] as const;
}
