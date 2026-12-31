import { formatNumber } from "@/utils/format";
import { sumItemStats, type ItemStats } from "@/utils/itemStats";

const STYLES = [
  { name: "Melee", color: "text-melee" },
  { name: "Ranged", color: "text-ranged" },
  { name: "Magic", color: "text-magic" },
];

/** Keys in the order of STYLES. */
const BONUSES: { name: string; keys: (keyof ItemStats)[] }[] = [
  {
    name: "Strength bonus",
    keys: ["strength", "archeryStrength", "magicStrength"],
  },
  { name: "Accuracy", keys: ["accuracy", "archeryAccuracy", "magicAccuracy"] },
  { name: "Defence", keys: ["defence", "archeryDefence", "magicDefence"] },
];

interface GearStatsProps {
  itemIds: (number | string | null | undefined)[];
}

/** Combined bonuses of worn items for each combat style. */
export default function GearStats({ itemIds }: GearStatsProps) {
  const stats = sumItemStats(itemIds);
  return (
    <table className="ic-stats">
      <thead>
        <tr>
          <th scope="col">
            <span className="ic-vh">Bonus</span>
          </th>
          {STYLES.map(({ name, color }) => (
            <th key={name} scope="col" className={color}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {BONUSES.map(({ name, keys }) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {keys.map((key) => (
              <td key={key}>{formatNumber(stats[key])}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
