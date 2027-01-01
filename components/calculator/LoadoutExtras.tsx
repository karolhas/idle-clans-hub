import Select from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import type { EnchantmentSource, useLoadouts } from "@/hooks/useLoadouts";
import type { CombatPotions } from "@/types/combat.types";

const ENCHANTMENTS: { value: EnchantmentSource; label: string }[] = [
  { value: "saved", label: "Saved with the loadout" },
  { value: "profile", label: "From the profile" },
  { value: "none", label: "None" },
  { value: "full", label: "All enchantments" },
];

const POTIONS: { key: keyof CombatPotions; label: string; effect: string }[] = [
  { key: "swiftness", label: "Swiftness", effect: "10% faster attacks" },
  {
    key: "resurrection",
    label: "Resurrection",
    effect: "Enemies return 40% faster",
  },
  {
    key: "purePower",
    label: "Pure Power",
    effect: "+20% melee damage and accuracy",
  },
  {
    key: "greatSight",
    label: "Great Sight",
    effect: "+10% archery damage and accuracy",
  },
  {
    key: "darkMagic",
    label: "Dark Magic",
    effect: "25% chance of +105% magic damage",
  },
  {
    key: "ancientKnowledge",
    label: "Ancient Knowledge",
    effect: "50% stronger enchantments",
  },
];

interface LoadoutExtrasProps {
  loadouts: ReturnType<typeof useLoadouts>;
}

/** Where the boosts of the jewellery come from. */
export function EnchantmentSelect({
  loadouts,
  hasPlayer,
}: LoadoutExtrasProps & { hasPlayer: boolean }) {
  const { active, enchantmentSource, change } = loadouts;
  return (
    <Select
      id="combatEnchantments"
      label="Jewellery enchantments"
      value={enchantmentSource}
      onChange={(source) => change({ enchantmentSource: source })}
      options={ENCHANTMENTS.filter(
        ({ value }) =>
          (value !== "profile" || hasPlayer) &&
          (value !== "saved" || typeof active?.enchantments === "object")
      )}
    />
  );
}

/** Combat potions used with the gear. */
export function PotionToggles({ loadouts }: LoadoutExtrasProps) {
  const { potions } = loadouts.current;
  return POTIONS.map(({ key, label, effect }) => (
    <Toggle
      key={key}
      label={`Potion of ${label}`}
      note={effect}
      isOn={potions[key]}
      onChange={(isOn) =>
        loadouts.change({ potions: { ...potions, [key]: isOn } })
      }
    />
  ));
}
