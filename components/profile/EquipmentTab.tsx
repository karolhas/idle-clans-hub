"use client";

import { useCallback, useState } from "react";
import { WikiModal } from "@/components/modals/WikiModal";
import GearStats from "@/components/player/GearStats";
import { GEAR_ROWS } from "@/components/player/gearSlots";
import SlotPicture, { getSlotClass } from "@/components/player/SlotPicture";
import EmptyState from "@/components/ui/EmptyState";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import type { Player } from "@/types/player.types";
import {
  equipmentNames,
  getItemImage,
  getItemWikiName,
  isEnchanted,
} from "@/utils/equipmentHelper";
import { capitalize } from "@/utils/format";
import { getItem, type GameItem } from "@/utils/gamedata/items";
import { PICTURES } from "@/utils/pictures";
import { SKILL_ORDER } from "@/utils/skills/constants/skillOrder";

interface WornItem {
  slot: string;
  item: GameItem;
}

const getWornItems = (equipment: Player["equipment"]): WornItem[] =>
  GEAR_ROWS.flat().flatMap((slot) => {
    const item = slot ? getItem(equipment?.[slot]) : null;
    return slot && item ? [{ slot, item }] : [];
  });

export default function EquipmentTab({ player }: { player: Player }) {
  const [openItem, setOpenItem] = useState<GameItem | null>(null);
  const close = useCallback(() => setOpenItem(null), []);
  const wornItems = getWornItems(player.equipment);
  const boosts = SKILL_ORDER.filter(
    (skill) => (player.enchantmentBoosts?.[skill] ?? 0) > 0
  );

  return (
    <div className="ic-equip">
      <div className="ic-stack">
        <Panel title="Equipment" picture={PICTURES.equipment}>
          <ul aria-label="Worn items" className="ic-slots">
            {GEAR_ROWS.flat().map((slot, index) =>
              slot ? (
                <Slot
                  key={slot}
                  slot={slot}
                  index={index}
                  item={wornItems.find((worn) => worn.slot === slot)?.item}
                  onOpen={setOpenItem}
                />
              ) : (
                <li key={`empty-${index}`} aria-hidden="true" />
              )
            )}
          </ul>
        </Panel>
        <Panel title="Bonuses from gear">
          <GearStats itemIds={wornItems.map(({ item }) => item.id)} />
        </Panel>
      </div>

      <div className="ic-stack">
        <Panel title="Worn items">
          {wornItems.length === 0 && (
            <EmptyState title="This player wears nothing right now." />
          )}
          <ul className="ic-gearlist">
            {wornItems.map(({ slot, item }) => (
              <li key={slot}>
                <Pic src={getItemImage(item)} size={36} />
                <span className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setOpenItem(item)}
                    className="ic-strong block text-left leading-5 hover:text-accent-text"
                  >
                    {item.name.replace(/^Enchanted /, "")}
                  </button>
                  <span className="ic-small ic-muted">
                    {equipmentNames[slot]}
                  </span>
                </span>
                {isEnchanted(item) && (
                  <span data-tier="blue" className="ic-badge ic-badge-sm">
                    Enchanted
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Panel>
        {boosts.length > 0 && (
          <section className="ic-panel">
            <h2 className="ic-h2">Skill enchantments</h2>
            <p className="ic-small ic-muted mb-4 mt-0.5">
              Bonus each skill gets from enchantment scrolls
            </p>
            <ul className="ic-boosts">
              {boosts.map((skill) => (
                <li key={skill} title={capitalize(skill)}>
                  <Pic
                    src={`/skills/${skill}.png`}
                    alt={capitalize(skill)}
                    size={32}
                  />
                  +{player.enchantmentBoosts![skill]}%
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {openItem && (
        <WikiModal itemName={getItemWikiName(openItem)} onClose={close} />
      )}
    </div>
  );
}

interface SlotProps {
  slot: string;
  item?: GameItem;
  index: number;
  onOpen: (item: GameItem) => void;
}

/** Worn item in the place it has in the game; opens its wiki page. */
function Slot({ slot, item, index, onOpen }: SlotProps) {
  if (!item) {
    return <li className="ic-slot ic-slot-empty">{equipmentNames[slot]}</li>;
  }
  return (
    <li>
      <button
        type="button"
        title={item.name}
        aria-label={`${equipmentNames[slot]}: ${item.name}`}
        onClick={() => onOpen(item)}
        className={getSlotClass(item)}
      >
        <SlotPicture item={item} index={index} />
      </button>
    </li>
  );
}
