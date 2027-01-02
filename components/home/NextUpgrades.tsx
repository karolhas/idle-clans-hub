"use client";

import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import type { Player } from "@/types/player.types";
import { formatNumber } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";
import { getImagePath } from "@/utils/upgrades/formatters/upgradeImageFormatter";
import { formatUpgradeName } from "@/utils/upgrades/formatters/upgradeNameFormatter";
import { getUpgradePlans, groupUpgradePlans } from "@/utils/upgrades/planner";
import PanelLink from "./PanelLink";

const ROWS = 3;

/** The cheapest upgrades that the player can still buy with gold. */
export default function NextUpgrades({ player }: { player: Player }) {
  const { gold, finished } = groupUpgradePlans(getUpgradePlans(player));

  return (
    <Panel
      title="Next upgrades"
      picture={PICTURES.upgrades}
      action={<PanelLink href="/calculator/upgrades">Planner</PanelLink>}
    >
      {gold.length === 0 && (
        <p className="ic-soft">
          {finished.length} upgrades finished. Only those that need an item are
          left.
        </p>
      )}
      <ul>
        {gold.slice(0, ROWS).map(({ key, owned, max, nextCost }) => (
          <li key={key} className="ic-line">
            <Pic src={getImagePath(key)} size={32} />
            <span className="min-w-0">
              <span className="ic-strong block leading-5">
                {formatUpgradeName(key)}
              </span>
              <span className="ic-small ic-muted">
                {max === 1 ? "Not bought yet" : `${owned} of ${max}`}
              </span>
            </span>
            <span className="ic-strong ml-auto whitespace-nowrap">
              {formatNumber(nextCost)} gold
            </span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
