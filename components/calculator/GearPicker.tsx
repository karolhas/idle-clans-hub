import Image from "next/image";
import type { AttackStyle, CombatGear, GearSlot, Loadout } from "@/types/combat.types";
import { COMBAT_GEAR } from "@/utils/calculator/combatCalculator";
import { equipmentNames, getItemImage } from "@/utils/equipmentHelper";
import { getItem } from "@/utils/gamedata/items";

const SLOTS: { slot: GearSlot; label: string }[] = [
  { slot: "rightHand", label: "Weapon" },
  { slot: "leftHand", label: "Off Hand" },
  { slot: "ammunition", label: "Ammunition" },
  ...(
    [
      "head",
      "body",
      "legs",
      "gloves",
      "boots",
      "cape",
      "belt",
      "earrings",
      "amulet",
      "jewellery",
      "bracelet",
      "pet",
    ] as const
  ).map((slot) => ({ slot, label: equipmentNames[slot] })),
];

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
  SLOTS.map(({ slot }) => [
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

  const pick = (slot: GearSlot, value: string) => {
    const next = { ...loadout, [slot]: value ? Number(value) : undefined };
    if (TWO_HANDED.has(next.rightHand ?? -1)) next.leftHand = undefined;
    onChange(next);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {SLOTS.map(({ slot, label }) => {
        const item = getItem(loadout[slot]);
        const gear = GEAR_BY_SLOT.get(slot) ?? [];
        const disabled = slot === "leftHand" && isTwoHanded;
        return (
          <label
            key={slot}
            className="flex items-center gap-3 p-2 rounded-xl bg-white/5 border border-white/10 min-w-0"
          >
            <span className="w-10 h-10 shrink-0 rounded-lg bg-black/40 flex items-center justify-center">
              {item && (
                <Image
                  src={getItemImage(item)}
                  alt=""
                  width={32}
                  height={32}
                  className="w-8 h-8 object-contain"
                  unoptimized
                />
              )}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-xs text-gray-500">{label}</span>
              <select
                value={loadout[slot] ?? ""}
                disabled={disabled}
                onChange={(e) => pick(slot, e.target.value)}
                className="w-full bg-transparent text-sm text-white truncate focus:outline-none focus:ring-2 focus:ring-teal-500/50 rounded disabled:text-gray-500 [&_option]:bg-black [&_optgroup]:bg-black"
              >
                <option value="">
                  {disabled ? "Two-handed weapon" : "Nothing"}
                </option>
                {slot === "rightHand" ? (
                  <WeaponOptions weapons={gear} />
                ) : (
                  gear.map(toOption)
                )}
              </select>
            </span>
          </label>
        );
      })}
    </div>
  );
}
