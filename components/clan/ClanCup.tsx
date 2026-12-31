"use client";

import { useMemo, useState } from "react";
import { TbCoins, TbMedal, TbTrophy } from "react-icons/tb";
import EmptyState from "@/components/ui/EmptyState";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import Rank from "@/components/ui/Rank";
import Segmented from "@/components/ui/Segmented";
import Skeleton from "@/components/ui/Skeleton";
import Tile from "@/components/ui/Tile";
import {
  useClanCupQuery,
  usePreviousCupCreditsQuery,
} from "@/hooks/queries/useClanCupQuery";
import type { ClanCupStanding } from "@/types/clan.types";
import {
  countTopPlaces,
  getCupGroups,
  TOP_PLACE_LIMIT,
  type CupResult,
} from "@/utils/clan/clanCup";
import { formatNumber } from "@/utils/format";

type Cup = "current" | "previous";

const CUPS: { value: Cup; label: string }[] = [
  { value: "current", label: "Current cup" },
  { value: "previous", label: "Previous cup" },
];

const NO_STANDINGS: ClanCupStanding[] = [];
const ICON_SIZE = 28;

export default function ClanCup({ clanName }: { clanName: string }) {
  const [cup, setCup] = useState<Cup>("current");
  const isPrevious = cup === "previous";
  const {
    data: standings = NO_STANDINGS,
    isLoading,
    error,
  } = useClanCupQuery(clanName, isPrevious);
  const { data: credits } = usePreviousCupCreditsQuery(clanName, isPrevious);
  const groups = useMemo(() => getCupGroups(standings), [standings]);

  return (
    <>
      <div className="ic-sec !mb-0">
        <h2 className="ic-h2">Clan Cup</h2>
        <Segmented
          label="Clan Cup edition"
          options={CUPS}
          value={cup}
          onChange={setCup}
          className="ml-auto"
        />
      </div>

      {isLoading && <Skeleton label="Loading Clan Cup results" height={320} />}
      {error && <EmptyState title={error.message} isError />}
      {!isLoading && !error && groups.length === 0 && (
        <EmptyState title={`This clan has no results in the ${cup} cup.`} />
      )}

      {groups.length > 0 && (
        <>
          <div className="ic-tiles">
            <Tile
              tier="gold"
              icon={<TbTrophy size={ICON_SIZE} />}
              label="best place"
            >
              #{Math.min(...standings.map(({ rank }) => rank))}
            </Tile>
            <Tile
              tier="green"
              icon={<TbMedal size={ICON_SIZE} />}
              label={`places in the top ${TOP_PLACE_LIMIT}`}
            >
              {countTopPlaces(standings)}
            </Tile>
            {isPrevious && credits != null && (
              <Tile
                tier="blue"
                icon={<TbCoins size={ICON_SIZE} />}
                label="clan credits won"
              >
                {formatNumber(credits)}
              </Tile>
            )}
          </div>
          <div className="ic-thirds">
            {groups.map(({ id, title, results }) => (
              <Panel key={id} title={title}>
                <ul>
                  {results.map((result) => (
                    <CupRow key={result.objective} {...result} />
                  ))}
                </ul>
              </Panel>
            ))}
          </div>
        </>
      )}
    </>
  );
}

function CupRow({ label, image, rank, result }: CupResult) {
  return (
    <li className="ic-row">
      <Pic src={image} size={32} />
      <span className="min-w-0">
        <span className="ic-strong block">{label}</span>
        <span className="ic-small ic-soft">{result}</span>
      </span>
      <Rank rank={rank} />
    </li>
  );
}
