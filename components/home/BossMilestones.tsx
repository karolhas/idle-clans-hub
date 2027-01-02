import Panel from "@/components/ui/Panel";
import Pic from "@/components/ui/Pic";
import { formatNumber, pluralize } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";
import { getBossMilestones } from "@/utils/player/goals";
import type { BossStats } from "@/utils/player/playerStats";
import { getNextKillTier } from "@/utils/player/prestige";

const ROWS = 3;

/** Bosses that are about to get their next colour. */
export default function BossMilestones({ bosses }: { bosses: BossStats[] }) {
  const milestones = getBossMilestones(bosses, ROWS);
  if (milestones.length === 0) return null;

  return (
    <Panel title="Boss milestones" picture={PICTURES.bosses}>
      <ul>
        {milestones.map(({ id, name, image, kills, unit }) => {
          const next = getNextKillTier(kills)!;
          return (
            <li key={id} className="ic-line">
              <Pic src={image} size={36} />
              <span className="min-w-0">
                <span className="ic-strong block leading-5">{name}</span>
                <span className="ic-small ic-muted">
                  {formatNumber(next.killsLeft)}{" "}
                  {pluralize(next.killsLeft, unit)} to{" "}
                  <span data-tier={next.tier} className="ic-t">
                    {next.tier}
                  </span>
                </span>
              </span>
              <span className="ic-strong ml-auto whitespace-nowrap">
                {formatNumber(kills)} {pluralize(kills, unit)}
              </span>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
