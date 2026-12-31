"use client";

import { useHydrated } from "@/hooks/useHydrated";
import { useActiveCharacter } from "@/lib/store/characters";
import EventBanner from "./EventBanner";
import GuestHome from "./GuestHome";
import PlayerHome from "./PlayerHome";

/**
 * The server does not know who is coming, so it sends both faces of the page
 * and the styles show the right one at once. Later only that one stays.
 */
export default function Home() {
  const isHydrated = useHydrated();
  const character = useActiveCharacter();

  return (
    <>
      <EventBanner />
      {(!isHydrated || !character) && (
        <div className="ic-for-guest ic-stack">
          <GuestHome />
        </div>
      )}
      {(!isHydrated || character) && (
        <div className="ic-for-player ic-stack">
          <PlayerHome name={character} />
        </div>
      )}
    </>
  );
}
