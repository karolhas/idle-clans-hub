import ItemIcon from "@/components/items/ItemIcon";
import Panel from "@/components/ui/Panel";
import { useDropCounts } from "@/lib/store/dropCounts";
import {
  formatShare,
  getDistribution,
  getLuck,
  getUsualRange,
  type Luck,
} from "@/utils/bosses/dropLuck";
import { GEMSTONE_ID } from "@/utils/bosses/rareDrops";
import { formatNumber, pluralize } from "@/utils/format";
import { getItem } from "@/utils/gamedata/items";
import DropCount from "./DropCount";
import LuckChart from "./LuckChart";

interface GemstoneLuckProps {
  /** Of all bosses that drop it. */
  kills: number;
  chance: number;
  username: string;
  isMine: boolean;
}

const describe = ({ isLucky, share }: Luck): string =>
  isLucky
    ? `${formatShare(share)} of players would have this many or more`
    : `${formatShare(share)} of players would have more by now`;

/** The best-known rare drop, shared by the six bosses of the valley. */
export default function GemstoneLuck({
  kills,
  chance,
  username,
  isMine,
}: GemstoneLuckProps) {
  const saved = useDropCounts(username)[GEMSTONE_ID];
  const count = isMine ? saved : undefined;
  const luck = count === undefined ? null : getLuck(kills, chance, count);
  const item = getItem(GEMSTONE_ID)!;
  const expected = (kills * chance).toFixed(1);
  const distribution = getDistribution(kills, chance);
  const [low, high] = getUsualRange(distribution);

  return (
    <Panel
      title="Godlike gemstones"
      action={
        isMine && (
          <span className="flex flex-wrap items-center justify-end gap-x-3">
            <span className="ic-soft">How many you got</span>
            <DropCount
              username={username}
              itemId={GEMSTONE_ID}
              itemName={item.name}
              count={count}
            />
          </span>
        )
      }
    >
      <div className="ic-luck">
        <div>
          <div className="flex items-center gap-5" data-tier={luck?.tier}>
            <ItemIcon item={item} className="h-16 w-16" />
            <div className="min-w-0">
              <p className={`ic-figure ${luck?.isLucky ? "ic-t" : ""}`}>
                {luck?.title ?? expected}
              </p>
              <p className="ic-soft first-letter:uppercase">
                {luck ? describe(luck) : "expected so far"}
              </p>
            </div>
          </div>
          <p className="ic-soft mt-5">
            {kills === 0
              ? `${username} has not beaten any of the six bosses in the Valley of Gods yet. Each kill has a ${chance * 100}% chance.`
              : `${formatNumber(kills)} ${pluralize(kills, "kill")} of the six bosses in the Valley of Gods, with a ${chance * 100}% chance each time, give ${expected} on average. ${
                  low === high
                    ? `Most players would have ${low}.`
                    : `Most players would have between ${formatNumber(low)} and ${formatNumber(high)}.`
                }`}
          </p>
        </div>
        {kills > 0 && (
          <LuckChart
            distribution={distribution}
            usual={[low, high]}
            count={count}
          />
        )}
      </div>
    </Panel>
  );
}
