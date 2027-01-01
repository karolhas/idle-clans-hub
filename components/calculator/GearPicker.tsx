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
import { COMBAT_GEAR } from "@/utils/calculator/combatGear";
import { capitalize } from "@/utils/format";
import { equipmentNames } from "@/utils/equipmentHelper";
import { getItem } from "@/utils/gamedata/items";
import { BELT_TOOLS, SKILLING_CLOTHES } from "@/utils/gamedata/skillingGear";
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

const SKILLING_SLOTS = new Set(SKILLING_CLOTHES.map(({ slot }) => slot));

/** Weapons are easier to find by the style an enemy is weak to. */
function getGroup({ id, slot, style }: CombatGear): string | undefined {
  if (slot === "rightHand") {
    if (getItem(id)?.category === "tools") return "Tools";
    return style ? STYLE_NAMES[style] : "No style";
  }
  return SKILLING_SLOTS.has(slot) ? "Combat" : undefined;
}

const OPTIONS_BY_SLOT = new Map<string, ItemOption[]>(
  Object.keys(equipmentNames).map((slot) => [
    slot,
    COMBAT_GEAR.filter((gear) => gear.slot === slot)
      .map((gear) => ({
        id: gear.id,
        name: getName(gear),
        group: getGroup(gear),
      }))
      .concat(
        SKILLING_CLOTHES.filter((clothes) => clothes.slot === slot).map(
          ({ id }) => ({
            id,
            name: getItem(id)!.name,
            group: "Skilling",
          })
        )
      )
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
  const group = options[0]?.group ? "Worn now" : undefined;
  return [{ id: item.id, name: item.name, group }, ...options];
}

/** The inventory is not worn, so this slot is not part of the gear. */
const TOOL_SLOT = "tool";
const TOOL_LABEL = "Inventory tool";
/** The free place next to the ring. */
const TOOL_SLOT_INDEX = 13;

const getToolOptions = (toolbeltTier: number): ItemOption[] =>
  BELT_TOOLS.filter((tool) => tool.toolbeltTier <= toolbeltTier)
    .map(({ id, name, skill }) => ({ id, name, group: capitalize(skill) }))
    // Tiers go up with the ids
    .sort((a, b) => a.group.localeCompare(b.group) || a.id - b.id);

const TWO_HANDED = new Set(
  COMBAT_GEAR.filter(({ twoHanded }) => twoHanded).map(({ id }) => id)
);

interface GearPickerProps {
  loadout: Loadout;
  /** What the loaded player wears, which may be skilling items. */
  worn: Loadout;
  onChange: (loadout: Loadout) => void;
  tool: number | undefined;
  onToolChange: (id: number | undefined) => void;
  /** Tier of the toolbelt upgrade; without it tools must be in the hand. */
  toolbeltTier: number;
}

function GearPicker({
  loadout,
  worn,
  onChange,
  tool,
  onToolChange,
  toolbeltTier,
}: GearPickerProps) {
  const isTwoHanded = TWO_HANDED.has(loadout.rightHand ?? -1);

  const [open, setOpen] = useState<{ slot: string; anchor: HTMLElement }>();
  // Kept here, so groups stay collapsed when the list opens again
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([]);
  const close = useCallback(() => setOpen(undefined), []);

  const pick = (slot: string, id: number | undefined) => {
    if (slot === TOOL_SLOT) {
      onToolChange(id);
      return;
    }
    const next: Loadout = { ...loadout, [slot]: id };
    if (TWO_HANDED.has(next.rightHand ?? -1)) next.leftHand = undefined;
    onChange(next);
  };

  const getId = (slot: string) =>
    slot === TOOL_SLOT ? tool : loadout[slot as GearSlot];
  const getLabel = (slot: string) =>
    slot === TOOL_SLOT ? TOOL_LABEL : equipmentNames[slot];

  const renderSlot = (slot: string, index: number) => {
    const isTool = slot === TOOL_SLOT;
    const label = getLabel(slot);
    const item = getItem(getId(slot));
    const isOpen = open?.slot === slot;
    const isLocked = isTool
      ? toolbeltTier === 0 && !item
      : slot === "leftHand" && isTwoHanded;
    const emptyText = !isLocked
      ? "Empty"
      : isTool
        ? "Needs the toolbelt upgrade"
        : "Two-handed weapon";
    return (
      <button
        type="button"
        title={`${label}: ${item?.name ?? emptyText}`}
        aria-label={`${label}: ${item?.name ?? emptyText}`}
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
          label
        )}
      </button>
    );
  };

  return (
    <>
      <div className="ic-equip items-center">
        <ul aria-label="Gear" className="ic-slots">
          {GEAR_ROWS.flat()
            .map((slot, index) => (index === TOOL_SLOT_INDEX ? TOOL_SLOT : slot))
            .map((slot, index) => (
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
          label={getLabel(open.slot)}
          anchor={open.anchor}
          options={
            open.slot === TOOL_SLOT
              ? getToolOptions(toolbeltTier)
              : getOptions(open.slot, worn[open.slot as GearSlot])
          }
          selectedId={getId(open.slot)}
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
