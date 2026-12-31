import { memo, useCallback, useState } from "react";
import GearStats from "@/components/player/GearStats";
import { GEAR_ROWS } from "@/components/player/gearSlots";
import SlotPicture, { getSlotClass } from "@/components/player/SlotPicture";
import type {
  AttackStyle,
  CombatGear,
  GearSlot,
  Loadout,
} from "@/types/combat.types";
import { COMBAT_GEAR } from "@/utils/calculator/combatCalculator";
import { equipmentNames } from "@/utils/equipmentHelper";
import { getItem } from "@/utils/gamedata/items";
import ItemPicker, { type ItemOption } from "./ItemPicker";

export const STYLE_NAMES: Record<AttackStyle, string> = {
  stab: "Stab",
  slash: "Slash",
  pound: "Pound",
  crush: "Crush",
  archery: "Archery",
  magic: "Magic",
  dragonfire: "Dragonfire",
};

const getName = (gear: CombatGear) => getItem(gear.id)?.name ?? `Item ${gear.id}`;

/** Weapons are easier to find by the style an enemy is weak to. */
const getGroup = ({ slot, style }: CombatGear) =>
  slot === "rightHand" ? (style ? STYLE_NAMES[style] : "No style") : undefined;

const OPTIONS_BY_SLOT = new Map<string, ItemOption[]>(
  Object.keys(equipmentNames).map((slot) => [
    slot,
    COMBAT_GEAR.filter((gear) => gear.slot === slot)
      .map((gear) => ({
        id: gear.id,
        name: getName(gear),
        group: getGroup(gear),
      }))
      .sort(
        (a, b) =>
          (a.group ?? "").localeCompare(b.group ?? "") ||
          a.name.localeCompare(b.name)
      ),
  ])
);
/** Adds the worn item when it is not combat gear, so it can be picked again. */
function getOptions(slot: string, wornId: number | undefined): ItemOption[] {
  const options = OPTIONS_BY_SLOT.get(slot) ?? [];
  const item = getItem(wornId);
  if (!item || options.some(({ id }) => id === item.id)) return options;
  const group = slot === "rightHand" ? "Worn now" : undefined;
  return [{ id: item.id, name: item.name, group }, ...options];
}

const TWO_HANDED = new Set(
  COMBAT_GEAR.filter(({ twoHanded }) => twoHanded).map(({ id }) => id)
);

interface GearPickerProps {
  loadout: Loadout;
  /** What the loaded player wears, which may be skilling items. */
  worn: Loadout;
  onChange: (loadout: Loadout) => void;
}

function GearPicker({ loadout, worn, onChange }: GearPickerProps) {
  const isTwoHanded = TWO_HANDED.has(loadout.rightHand ?? -1);

  const [open, setOpen] = useState<{ slot: string; anchor: HTMLElement }>();
  // Kept here, so groups stay collapsed when the list opens again
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);
  const close = useCallback(() => setOpen(undefined), []);

  const pick = (slot: string, id: number | undefined) => {
    const next: Loadout = { ...loadout, [slot]: id };
    if (TWO_HANDED.has(next.rightHand ?? -1)) next.leftHand = undefined;
    onChange(next);
  };

  const renderSlot = (slot: string, index: number) => {
    const item = getItem(loadout[slot as GearSlot]);
    const isOpen = open?.slot === slot;
    const isLocked = slot === "leftHand" && isTwoHanded;
    const emptyText = isLocked ? "Two-handed weapon" : "Empty";
    return (
      <button
        type="button"
        title={item?.name ?? emptyText}
        aria-label={`${equipmentNames[slot]}: ${item?.name ?? emptyText}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        disabled={isLocked}
        onClick={(event) =>
          setOpen(isOpen ? undefined : { slot, anchor: event.currentTarget })
        }
        className={`ic-slot-pick ${
          item ? getSlotClass(item) : "ic-slot ic-slot-empty"
        }`}
      >
        {item ? (
          // The key asks for the picture again when the item changes
          <SlotPicture key={item.id} item={item} index={index} />
        ) : (
          equipmentNames[slot]
        )}
      </button>
    );
  };

  return (
    <>
      <div className="ic-equip items-center">
        <ul aria-label="Gear" className="ic-slots">
          {GEAR_ROWS.flat().map((slot, index) => (
            <li key={slot ?? `gap-${index}`} aria-hidden={!slot}>
              {slot && renderSlot(slot, index)}
            </li>
          ))}
        </ul>
        <GearStats itemIds={Object.values(loadout)} />
      </div>
      {open && (
        <ItemPicker
          key={open.slot}
          label={equipmentNames[open.slot]}
          anchor={open.anchor}
          options={getOptions(open.slot, worn[open.slot as GearSlot])}
          selectedId={loadout[open.slot as GearSlot]}
          collapsedGroups={collapsedGroups}
          onToggleGroup={(group) =>
            setCollapsedGroups((all) =>
              all.includes(group)
                ? all.filter((other) => other !== group)
                : [...all, group]
            )
          }
          onPick={(id) => pick(open.slot, id)}
          onClose={close}
        />
      )}
    </>
  );
}

/** Skips rendering while other inputs of the calculator change. */
export default memo(GearPicker);
