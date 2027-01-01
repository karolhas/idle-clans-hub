"use client";

import { useCallback, useMemo, useState } from "react";
import { loadoutStore } from "@/lib/store/loadouts";
import type { CombatPotions, CombatSetup, Loadout } from "@/types/combat.types";
import type { Player } from "@/types/player.types";
import { getLoadoutFromPlayer } from "@/utils/calculator/combatCalculator";
import { getFullEnchantments } from "@/utils/calculator/combatGear";
import {
  activateLoadout,
  copyEnchantments,
  findLoadout,
  getPlayerKey,
  NO_POTIONS,
  putLoadout,
  removeLoadout,
  type SavedLoadout,
} from "@/utils/calculator/loadouts";

/** "saved" are the boosts kept in the chosen loadout. */
export type EnchantmentSource = "profile" | "none" | "full" | "saved";

/** What a loadout decides about a fight. */
export type GearSetup = Pick<
  CombatSetup,
  "loadout" | "potions" | "enchantments"
>;

/** A tool was taken out of the inventory. */
const NO_TOOL = null;

interface Edits {
  gear?: Loadout;
  tool?: number | typeof NO_TOOL;
  potions?: CombatPotions;
  enchantmentSource?: EnchantmentSource;
}

const NO_EDITS: Edits = {};

const resolve = ({ gear, potions, enchantments }: SavedLoadout): GearSetup => ({
  loadout: gear,
  potions,
  enchantments:
    enchantments === "none"
      ? {}
      : enchantments === "full"
        ? getFullEnchantments(gear)
        : enchantments,
});

/** The chosen loadout, or the worn gear, with changes that are not saved yet. */
export function useLoadouts(
  player: Player | undefined,
  /** Where the name of the chosen loadout is kept. */
  key = getPlayerKey(player?.username)
) {
  const saved = loadoutStore.use();
  const active = findLoadout(saved.list, saved.active[key]);
  const [edits, setEdits] = useState(NO_EDITS);

  const worn: GearSetup = useMemo(
    () => ({
      loadout: getLoadoutFromPlayer(player),
      potions: NO_POTIONS,
      enchantments: player?.enchantmentBoosts ?? {},
    }),
    [player]
  );

  const savedSource: EnchantmentSource = !active
    ? player
      ? "profile"
      : "none"
    : typeof active.enchantments === "string"
      ? active.enchantments
      : "saved";
  const enchantmentSource = edits.enchantmentSource ?? savedSource;

  const current: GearSetup = useMemo(() => {
    const base = active ? resolve(active) : worn;
    const loadout = edits.gear ?? base.loadout;
    return {
      loadout,
      potions: edits.potions ?? base.potions,
      enchantments: {
        profile: worn.enchantments,
        none: {},
        full: getFullEnchantments(loadout),
        saved: base.enchantments,
      }[enchantmentSource],
    };
  }, [active, worn, edits, enchantmentSource]);

  const tool =
    edits.tool === undefined ? active?.tool : (edits.tool ?? undefined);

  const change = useCallback(
    (changes: Edits) => setEdits((all) => ({ ...all, ...changes })),
    []
  );
  const changeGear = useCallback((gear: Loadout) => change({ gear }), [change]);
  const changeTool = useCallback(
    (id: number | undefined) => change({ tool: id ?? NO_TOOL }),
    [change]
  );
  const undoChanges = () => setEdits(NO_EDITS);

  const choose = (name: string | undefined) => {
    loadoutStore.set(activateLoadout(loadoutStore.get(), key, name));
    undoChanges();
  };

  /** Saves what is on the page, over the loadout called oldName if given. */
  const save = (name: string, oldName?: string) => {
    const loadout: SavedLoadout = {
      name,
      gear: current.loadout,
      ...(tool !== undefined && { tool }),
      potions: current.potions,
      enchantments:
        enchantmentSource === "none" || enchantmentSource === "full"
          ? enchantmentSource
          : copyEnchantments(current.enchantments),
    };
    loadoutStore.set(
      activateLoadout(
        putLoadout(loadoutStore.get(), loadout, oldName),
        key,
        name
      )
    );
    undoChanges();
  };

  /** Changes only the name; other changes still wait to be saved. */
  const rename = (name: string) => {
    if (!active) return;
    loadoutStore.set(
      putLoadout(loadoutStore.get(), { ...active, name }, active.name)
    );
  };

  const remove = (name: string) => {
    loadoutStore.set(removeLoadout(loadoutStore.get(), name));
    undoChanges();
  };

  const restore = (loadout: SavedLoadout) => {
    loadoutStore.set(
      activateLoadout(
        putLoadout(loadoutStore.get(), loadout),
        key,
        loadout.name
      )
    );
    undoChanges();
  };

  const setups = useMemo(
    () => saved.list.map((entry) => ({ name: entry.name, setup: resolve(entry) })),
    [saved.list]
  );

  return {
    list: saved.list,
    /** Setups of all saved loadouts, without unsaved changes. */
    setups,
    active,
    worn,
    current,
    tool,
    enchantmentSource,
    isChanged: edits !== NO_EDITS,
    change,
    changeGear,
    changeTool,
    undoChanges,
    choose,
    save,
    rename,
    remove,
    restore,
  };
}
