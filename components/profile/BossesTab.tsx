import type { ReactElement } from "react";
import {
  TbBuildingCastle,
  TbFlag3,
  TbSkull,
  TbSwords,
  TbUsersGroup,
} from "react-icons/tb";
import Legend from "@/components/ui/Legend";
import Tile from "@/components/ui/Tile";
import { formatNumber } from "@/utils/format";
import {
  ARCANE_TOWER_FLOORS,
  type BossGroup,
  type BossStats,
} from "@/utils/player/playerStats";
import type { Tier } from "@/utils/player/prestige";
import BossCard from "./BossCard";

const ICON_SIZE = 28;

const GROUPS: {
  id: BossGroup;
  title: string;
  total: string;
  tier: Tier;
  icon: ReactElement;
}[] = [
  {
    id: "bosses",
    title: "Bosses",
    total: "boss kills",
    tier: "green",
    icon: <TbSwords size={ICON_SIZE} />,
  },
  {
    id: "eliteBosses",
    title: "Elite bosses",
    total: "elite boss kills",
    tier: "red",
    icon: <TbSkull size={ICON_SIZE} />,
  },
  {
    id: "clanBosses",
    title: "Clan bosses",
    total: "clan boss kills",
    tier: "orange",
    icon: <TbUsersGroup size={ICON_SIZE} />,
  },
  {
    id: "raids",
    title: "Raids",
    total: "raids and waves",
    tier: "purple",
    icon: <TbFlag3 size={ICON_SIZE} />,
  },
];

const LEGEND: { tier: Tier; text: string }[] = [
  { tier: "white", text: "1 kill" },
  { tier: "green", text: "50" },
  { tier: "blue", text: "100" },
  { tier: "purple", text: "200" },
  { tier: "orange", text: "500" },
  { tier: "red", text: "2,500" },
];

/** A clan's kills add up fast, so its colours come from the rankings. */
const CLAN_LEGEND: { tier: Tier; text: string }[] = [
  { tier: "green", text: "Top 5,000" },
  { tier: "blue", text: "1,000" },
  { tier: "purple", text: "500" },
  { tier: "gold", text: "100" },
];

interface BossesTabProps {
  bosses: BossStats[];
  /** Highest floor of the Arcane Tower, left out for a clan. */
  towerFloor?: number;
  isClan?: boolean;
}

export default function BossesTab({
  bosses,
  towerFloor = 0,
  isClan = false,
}: BossesTabProps) {
  const inGroup = (id: BossGroup) => bosses.filter(({ group }) => group === id);

  return (
    <>
      <div className="ic-tiles">
        {GROUPS.map(({ id, total, tier, icon }) => (
          <Tile key={id} tier={tier} icon={icon} label={total}>
            {formatNumber(
              inGroup(id).reduce((sum, { kills }) => sum + kills, 0)
            )}
          </Tile>
        ))}
        {!isClan && (
          <Tile
            tier="cyan"
            icon={<TbBuildingCastle size={ICON_SIZE} />}
            label="Arcane Tower floors"
          >
            {towerFloor > 0
              ? `${towerFloor} of ${ARCANE_TOWER_FLOORS}`
              : "Not started"}
          </Tile>
        )}
      </div>

      {isClan ? (
        <Legend label="Colours by place" steps={CLAN_LEGEND} />
      ) : (
        <Legend label="Colours by kills" steps={LEGEND} />
      )}

      {GROUPS.map(({ id, title }) => (
        <section key={id}>
          <h2 className="ic-h2 mb-3">{title}</h2>
          <ul className="ic-pgrid">
            {inGroup(id).map((boss, index) => (
              <BossCard
                key={boss.id}
                boss={boss}
                index={index}
                isClan={isClan}
              />
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
