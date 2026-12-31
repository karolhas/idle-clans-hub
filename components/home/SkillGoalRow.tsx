import Bar from "@/components/ui/Bar";
import Pic from "@/components/ui/Pic";
import { capitalize, formatNumber } from "@/utils/format";
import type { SkillStats } from "@/utils/player/playerStats";
import { TRUE_MASTER_XP } from "@/utils/player/prestige";

const MILLION = 1_000_000;

const toMillions = (xp: number) => `${(xp / MILLION).toFixed(1)}M`;

interface SkillGoalRowProps {
  skill: SkillStats;
  /** XP that the goal needs. */
  goalXp: number;
}

/** One skill with its way to the goal. */
export default function SkillGoalRow({ skill, goalXp }: SkillGoalRowProps) {
  const { name, xp, level } = skill;
  const isMastery = goalXp === TRUE_MASTER_XP;
  const progress = (xp / goalXp) * 100;
  const title = capitalize(name);

  return (
    <li className="ic-skillrow">
      <Pic src={`/skills/${name}.png`} size={36} />
      <p className="ic-strong">{title}</p>
      <p className="ic-small ic-soft text-right">
        {isMastery ? `${toMillions(xp)} XP` : `Level ${level}`},{" "}
        <b className="ic-strong text-ink">
          {isMastery
            ? toMillions(goalXp - xp)
            : `${formatNumber(goalXp - xp)} XP`}
        </b>{" "}
        to go
      </p>
      <Bar
        value={progress}
        label={`${title}: ${progress.toFixed(1)}% of the way`}
        className={isMastery ? "ic-bar-mastery" : ""}
      />
    </li>
  );
}
