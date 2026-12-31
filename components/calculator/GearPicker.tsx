import Image from "next/image";
import { Tooltip } from "react-tooltip";
import EquipmentLayout from "@/components/player/EquipmentLayout";
import type { AttackStyle, CombatGear, GearSlot, Loadout } from "@/types/combat.types";
import { COMBAT_GEAR } from "@/utils/calculator/combatCalculator";
import { equipmentNames, getItemImage } from "@/utils/equipmentHelper";
import { getItem } from "@/utils/gamedata/items";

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

const GEAR_BY_SLOT = new Map(
  Object.keys(equipmentNames).map((slot) => [
    slot,
    COMBAT_GEAR.filter((gear) => gear.slot === slot).sort((a, b) =>
      getName(a).localeCompare(getName(b))
    ),
  ])
);
const TWO_HANDED = new Set(
  COMBAT_GEAR.filter(({ twoHanded }) => twoHanded).map(({ id }) => id)
);

const toOption = (gear: CombatGear) => (
  <option key={gear.id} value={gear.id}>
    {getName(gear)}
  </option>
);

/** Weapons are easier to find by the style an enemy is weak to. */
function WeaponOptions({ weapons }: { weapons: CombatGear[] }) {
  const styles = [...new Set(weapons.map(({ style }) => style))].sort();
  return styles.map((style) => (
    <optgroup key={style ?? "none"} label={style ? STYLE_NAMES[style] : "No style"}>
      {weapons.filter((weapon) => weapon.style === style).map(toOption)}
    </optgroup>
  ));
}

interface GearPickerProps {
  loadout: Loadout;
  onChange: (loadout: Loadout) => void;
}

export default function GearPicker({ loadout, onChange }: GearPickerProps) {
  const isTwoHanded = TWO_HANDED.has(loadout.rightHand ?? -1);

  const pick = (slot: string, value: string) => {
    const next: Loadout = {
      ...loadout,
      [slot]: value ? Number(value) : undefined,
    };
    if (TWO_HANDED.has(next.rightHand ?? -1)) next.leftHand = undefined;
    onChange(next);
  };

  const renderSlot = (slot: string) => {
    const id = loadout[slot as GearSlot];
    const item = getItem(id);
    const gear = GEAR_BY_SLOT.get(slot) ?? [];
    const disabled = slot === "leftHand" && isTwoHanded;
    const emptyText = disabled ? "Two-handed weapon" : "Empty";
    const tooltipId = `tooltip-gear-${slot}`;
    return (
      <div className="flex flex-col items-center gap-1">
        <div
          data-tooltip-id={tooltipId}
          className={`relative sm:w-[72px] sm:h-[72px] w-14 h-14 bg-black/30 border border-white/10 rounded-xl flex items-center justify-center transition-all duration-300 focus-within:ring-2 focus-within:ring-teal-500/50 ${
            disabled ? "opacity-40" : "hover:border-emerald-500/50"
          }`}
        >
          {item ? (
            <Image
              src={getItemImage(item)}
              alt=""
              width={40}
              height={40}
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
              unoptimized
            />
          ) : (
            !disabled && (
              <span aria-hidden className="text-xl text-gray-600">
                +
              </span>
            )
          )}
          {/* Invisible on top of the picture, so a click opens the list */}
          <select
            aria-label={equipmentNames[slot]}
            value={id ?? ""}
            disabled={disabled}
            onChange={(e) => pick(slot, e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed [&_option]:bg-black [&_option]:text-white [&_optgroup]:bg-black [&_optgroup]:text-gray-400"
          >
            <option value="">{emptyText}</option>
            {slot === "rightHand" ? (
              <WeaponOptions weapons={gear} />
            ) : (
              gear.map(toOption)
            )}
          </select>
        </div>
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
    <EquipmentLayout itemIds={Object.values(loadout)} renderSlot={renderSlot} />
  );
}
