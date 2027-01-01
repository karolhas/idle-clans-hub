"use client";
import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import type { Player } from "@/types/player.types";
import { formatNumber } from "@/utils/format";
import { getImagePath } from "@/utils/upgrades/formatters/upgradeImageFormatter";
import { formatUpgradeName } from "@/utils/upgrades/formatters/upgradeNameFormatter";
import { useUpgradePlans } from "@/components/upgrades/useUpgradePlans";
import PanelLink from "./PanelLink";

const ROWS = 3;

/** The cheapest upgrades that the player does not have yet. */
export default function NextUpgrades({ player }: { player: Player }) {
  const plans = useUpgradePlans(player)?.plans ?? [];
  const rows = plans
    .filter((p) => p.owned < p.max && p.items.length === 0)
    .sort((a, b) => a.nextCost - b.nextCost)
    .slice(0, ROWS);
  return (
    <Panel title="Next upgrades" action={<PanelLink href="/calculator/upgrades">Planner</PanelLink>}>
      <ul>
        {rows.map((p) => (
          <li key={p.key} className="ic-line">
            <Pic src={getImagePath(p.key)} size={32} />
            <span className="min-w-0">
              <span className="ic-strong block leading-5">{formatUpgradeName(p.key)}</span>
              <span className="ic-small ic-muted">{p.max === 1 ? "Not bought yet" : `${p.owned} of ${p.max}`}</span>
            </span>
            <span className="ic-strong ml-auto whitespace-nowrap">{formatNumber(p.nextCost)} gold</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
