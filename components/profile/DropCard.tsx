import ItemIcon from "@/components/items/ItemIcon";
import ItemLink from "@/components/items/ItemLink";
import Bar from "@/components/ui/Bar";
import { Halo, Sheen, Sparks } from "@/components/ui/Effects";
import { formatShare, getChanceOfAny, getLuck } from "@/utils/bosses/dropLuck";
import type { BossDrop } from "@/utils/bosses/rareDrops";
import { formatNumber, pluralize } from "@/utils/format";
import { getItem } from "@/utils/gamedata/items";
import { isGlowing } from "@/utils/player/prestige";
import DropCount from "./DropCount";

interface DropCardProps {
  drop: BossDrop;
  /** Place on the page, so that neighbours do not glow at the same time. */
  index: number;
  username: string;
  count?: number;
  isMine: boolean;
}

/** One rare drop of a boss: the chance so far and the player's luck. */
export default function DropCard({
  drop: { itemId, bossName, kills, chance },
  index,
  username,
  count,
  isMine,
}: DropCardProps) {
  const item = getItem(itemId);
  if (!item) return null;

  const luck =
    isMine && count !== undefined ? getLuck(kills, chance, count) : null;
  const tier = luck?.tier ?? "none";
  const soFar = getChanceOfAny(kills, chance);
  const odds = `1 in ${formatNumber(Math.round(1 / chance))}`;
  const summary =
    kills === 0
      ? `No kills yet, ${odds}`
      : `${formatShare(soFar)} chance so far, ${odds}`;
  const icon = <ItemIcon item={item} className="h-12 w-12" />;

  return (
    <li data-tier={tier} className="ic-pcard">
      {isGlowing(tier) && <Sparks index={index} />}
      {tier === "red" && <Sheen index={index} />}
      <div className="ic-pcard-top items-center">
        {isGlowing(tier) ? <Halo index={index}>{icon}</Halo> : icon}
        <div>
          <p className="ic-strong leading-5">
            <ItemLink itemId={itemId}>{item.name}</ItemLink>
          </p>
          <p className="ic-small ic-soft">
            {formatNumber(kills)} {bossName} {pluralize(kills, "kill")}
          </p>
        </div>
        {isMine && (
          <DropCount
            username={username}
            itemId={itemId}
            itemName={item.name}
            count={count}
          />
        )}
      </div>
      <Bar value={soFar * 100} label={summary} />
      <p className="ic-pcard-foot ic-small ic-soft">
        <span className="first-letter:uppercase">{summary}</span>
        {luck && (
          <span
            className={`whitespace-nowrap font-semibold ${luck.isLucky ? "ic-t" : "ic-strong"}`}
          >
            {luck.title}
          </span>
        )}
      </p>
    </li>
  );
}
