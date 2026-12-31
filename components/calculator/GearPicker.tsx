import { memo, useCallback, useState } from "react";
import Image from "next/image";
import { Tooltip } from "react-tooltip";
import EquipmentLayout from "@/components/player/EquipmentLayout";
import type { AttackStyle, CombatGear, GearSlot, Loadout } from "@/types/combat.types";
import { COMBAT_GEAR } from "@/utils/calculator/combatCalculator";
import { equipmentNames, getItemImage } from "@/utils/equipmentHelper";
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

  const renderSlot = (slot: string) => {
    const id = loadout[slot as GearSlot];
    const item = getItem(id);
    const isOpen = open?.slot === slot;
    const disabled = slot === "leftHand" && isTwoHanded;
    const emptyText = disabled ? "Two-handed weapon" : "Empty";
    const tooltipId = `tooltip-gear-${slot}`;
    return (
      <div className="flex flex-col items-center gap-1">
        <button
          type="button"
          aria-label={`${equipmentNames[slot]}: ${item?.name ?? emptyText}`}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          disabled={disabled}
          onClick={(e) =>
            setOpen(isOpen ? undefined : { slot, anchor: e.currentTarget })
          }
          data-tooltip-id={isOpen ? undefined : tooltipId}
          className={`relative sm:w-[72px] sm:h-[72px] w-14 h-14 bg-black/30 border border-white/10 rounded-xl flex items-center justify-center transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/50 disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:border-emerald-500/50 ${
            isOpen ? "ring-2 ring-teal-500/50" : ""
          }`}
        >
          {item ? (
            <Image
              src={getItemImage(item)}
              alt=""
              width={40}
              height={40}
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
            />
          ) : (
            !disabled && (
              <span aria-hidden className="text-xl text-gray-600">
                +
              </span>
            )
          )}
        </button>
        <Tooltip id={tooltipId} place="top" className="z-50">
          {item?.name ?? emptyText}
        </Tooltip>
        <span className="text-[9px] text-gray-400 font-medium">
          {equipmentNames[slot]}
        </span>
      </div>
    );
  };

  return (
    <>
      <EquipmentLayout
        itemIds={Object.values(loadout)}
        renderSlot={renderSlot}
      />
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
