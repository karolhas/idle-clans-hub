"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { FaTrophy } from "react-icons/fa";
import {
  useClanCupQuery,
  usePreviousCupCreditsQuery,
} from "@/hooks/queries/useClanCupQuery";
import {
  countTopPlaces,
  getCupGroups,
  TOP_PLACE_LIMIT,
  type CupResult,
} from "@/utils/clan/clanCup";
import ClanSection, {
  ClanSectionLoading,
  ClanSectionStats,
} from "./ClanSection";

type Cup = "current" | "previous";

const CUPS: { value: Cup; label: string }[] = [
  { value: "current", label: "Current cup" },
  { value: "previous", label: "Previous cup" },
];

const PODIUM_COLORS: Record<number, string> = {
  1: "bg-amber-400/20 text-amber-300 border-amber-400/40",
  2: "bg-slate-300/20 text-slate-200 border-slate-300/40",
  3: "bg-orange-500/20 text-orange-300 border-orange-500/40",
};

const getRankColor = (rank: number) => {
  if (PODIUM_COLORS[rank]) return PODIUM_COLORS[rank];
  return rank <= TOP_PLACE_LIMIT
    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
    : "bg-white/5 text-gray-400 border-white/10";
};

export default function ClanCup({ clanName }: { clanName: string }) {
  const [cup, setCup] = useState<Cup>("current");
  const isPrevious = cup === "previous";
  const {
    data: standings = [],
    isLoading,
    error,
  } = useClanCupQuery(clanName, isPrevious);
  const { data: credits } = usePreviousCupCreditsQuery(clanName, isPrevious);
  const groups = useMemo(() => getCupGroups(standings), [standings]);
  const hasCredits = isPrevious && credits != null;

  return (
    <ClanSection
      title="Clan Cup"
      icon={<FaTrophy />}
      switchLabel="Clan Cup edition"
      options={CUPS}
      selected={cup}
      onSelect={setCup}
    >
      {isLoading && <ClanSectionLoading label="Loading Clan Cup standings" />}
      {error && <p className="text-red-400">{error.message}</p>}
      {!isLoading && !error && groups.length === 0 && (
        <p className="text-gray-400">
          This clan has no results in the {cup} cup.
        </p>
      )}
      {groups.length > 0 && (
        <>
          <ClanSectionStats
            stats={[
              {
                label: "Best place",
                value: `#${Math.min(...standings.map(({ rank }) => rank))}`,
              },
              {
                label: `Top ${TOP_PLACE_LIMIT} places`,
                value: countTopPlaces(standings),
              },
              ...(hasCredits
                ? [
                    {
                      label: "Clan credits won",
                      value: credits.toLocaleString("en-US"),
                    },
                  ]
                : []),
            ]}
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {groups.map(({ id, title, results }) => (
              <div key={id}>
                <h4 className="text-lg font-bold text-emerald-400 mb-3">
                  {title}
                </h4>
                <ul className="bg-black/30 rounded-xl border border-white/5 overflow-hidden">
                  {results.map((result) => (
                    <CupRow key={result.objective} {...result} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </ClanSection>
  );
}

function CupRow({ label, image, rank, result }: CupResult) {
  return (
    <li className="flex items-center gap-3 p-2.5 border-b border-white/5 last:border-0">
      <Image
        src={image}
        alt=""
        width={24}
        height={24}
        className="object-contain flex-shrink-0"
      />
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-medium text-gray-200">{label}</span>
        <span className="block text-xs font-mono text-gray-400">{result}</span>
      </span>
      <span
        className={`text-xs font-bold px-2 py-1 rounded border ${getRankColor(rank)}`}
      >
        #{rank.toLocaleString("en-US")}
      </span>
    </li>
  );
}
