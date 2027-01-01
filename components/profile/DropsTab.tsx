"use client";

import Fold from "@/components/ui/Fold";
import Legend from "@/components/ui/Legend";
import { useIsMyCharacter } from "@/hooks/useLoadoutsPath";
import { useDropCounts } from "@/lib/store/dropCounts";
import type { Player } from "@/types/player.types";
import { getChanceOfAny } from "@/utils/bosses/dropLuck";
import { getPlayerDrops, type BossDrop } from "@/utils/bosses/rareDrops";
import { pluralize } from "@/utils/format";
import type { Tier } from "@/utils/player/prestige";
import DropCard from "./DropCard";
import GemstoneLuck from "./GemstoneLuck";
import NotedDrops from "./NotedDrops";

const LEGEND: { tier: Tier; text: string }[] = [
  { tier: "green", text: "Lucky half" },
  { tier: "blue", text: "Top 25%" },
  { tier: "purple", text: "10%" },
  { tier: "orange", text: "5%" },
  { tier: "red", text: "1%" },
];
/** Drops that are this unlikely so far wait under a button. */
const MIN_CHANCE = 0.05;

/** How lucky the player is with the rare drops of bosses. */
export default function DropsTab({ player }: { player: Player }) {
  const { username } = player;
  const isMine = useIsMyCharacter(username);
  const counts = useDropCounts(username);
  const { gemstones, drops } = getPlayerDrops(player.pvmStats);

  const isShown = ({ itemId, kills, chance }: BossDrop) =>
    getChanceOfAny(kills, chance) >= MIN_CHANCE ||
    (isMine && counts[itemId] > 0);
  const shown = drops.filter(isShown);
  const unlikely = drops.filter((drop) => !isShown(drop));

  const showCards = (list: BossDrop[]) => (
    <ul className="ic-pgrid">
      {list.map((drop, index) => (
        <DropCard
          key={drop.itemId}
          drop={drop}
          index={index}
          username={username}
          count={counts[drop.itemId]}
          isMine={isMine}
        />
      ))}
    </ul>
  );

  return (
    <>
      <GemstoneLuck {...gemstones} username={username} isMine={isMine} />
      <NotedDrops player={player} />

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="ic-h2">Rare drops by boss</h2>
          {isMine && <Legend label="Colours by luck" steps={LEGEND} />}
        </div>
        {shown.length > 0 ? (
          showCards(shown)
        ) : (
          <p className="ic-soft">
            {username} has too few boss kills for any of these drops yet.
          </p>
        )}
        {unlikely.length > 0 && (
          <Fold
            className="ic-panel ic-fold-panel mt-4"
            trigger={
              <span className="min-w-0 flex-1">
                <span className="ic-h3 block">
                  {unlikely.length} more {pluralize(unlikely.length, "drop")}
                </span>
                <span className="ic-small ic-muted block">
                  Less than a {MIN_CHANCE * 100}% chance so far
                </span>
              </span>
            }
          >
            <div className="pb-6">{showCards(unlikely)}</div>
          </Fold>
        )}
        <p className="ic-small ic-muted mt-4 max-w-[90ch]">
          {isMine
            ? "The game does not tell how many drops you got, so type them in. They stay in this browser and nobody else sees them. "
            : "The game does not tell how many drops a player got, so these are only chances. "}
          Each counted kill is one try at the chance from the game&apos;s drop
          tables, without loot boosts. Raids are not included.
        </p>
      </section>
    </>
  );
}
