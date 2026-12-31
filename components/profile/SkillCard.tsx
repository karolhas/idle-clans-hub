import Bar from "@/components/ui/Bar";
import { Halo, Sheen, Sparks } from "@/components/ui/Effects";
import Pic from "@/components/ui/Pic";
import Rank from "@/components/ui/Rank";
import { capitalize, formatNumber } from "@/utils/format";
import { getLevelProgress, type SkillStats } from "@/utils/player/playerStats";
import {
  getSkillTier,
  isGlowing,
  TRUE_MASTER_XP,
} from "@/utils/player/prestige";
import { MAX_LEVEL } from "@/utils/common/constants/xpTable";
import { formatProfileDate } from "@/utils/player/profileDetails";
import { getXpForLevel } from "@/utils/common/calculations/xpCalculations";

const PICTURE_SIZE = 44;
const MILLION = 1_000_000;

interface SkillCardProps {
  skill: SkillStats;
  /** Place on the page, so that neighbours do not glow at the same time. */
  index: number;
}

export default function SkillCard({ skill, index }: SkillCardProps) {
  const { name, xp, level, rank, masteredAt } = skill;
  const tier = getSkillTier(level, xp);
  const isMaster = tier === "red";
  const title = capitalize(name);
  const picture = <Pic src={`/skills/${name}.png`} size={PICTURE_SIZE} />;

  return (
    <li data-tier={tier} className="ic-pcard">
      {isGlowing(tier) && <Sparks index={index} />}
      {isMaster && <Sheen index={index} />}
      <div className="ic-pcard-top">
        {isGlowing(tier) ? <Halo index={index}>{picture}</Halo> : picture}
        <div>
          <p className="ic-strong leading-5">{title}</p>
          <p className="ic-pval">
            {isMaster ? "True Master" : `Level ${level}`}
          </p>
        </div>
        <Rank rank={rank} />
      </div>
      <SkillProgress {...skill} title={title} />
      <p className="ic-pcard-foot ic-small ic-soft">
        <span>{formatNumber(xp)} XP</span>
        <span>{getGoal(skill, masteredAt)}</span>
      </p>
    </li>
  );
}

const getGoal = ({ xp, level }: SkillStats, masteredAt?: Date): string => {
  if (xp >= TRUE_MASTER_XP) {
    const date = formatProfileDate(masteredAt?.toISOString());
    return date ? `since ${date}` : "";
  }
  if (level >= MAX_LEVEL) {
    return `${((TRUE_MASTER_XP - xp) / MILLION).toFixed(1)}M to 500M`;
  }
  return `${formatNumber(getXpForLevel(level + 1) - xp)} to ${level + 1}`;
};

function SkillProgress({ title, ...skill }: SkillStats & { title: string }) {
  if (skill.level >= MAX_LEVEL) {
    const progress = Math.min(100, (skill.xp / TRUE_MASTER_XP) * 100);
    return (
      <Bar
        value={progress}
        label={`${title}: ${progress.toFixed(1)}% of 500M XP`}
        className="ic-bar-mastery"
      />
    );
  }
  const progress = getLevelProgress(skill);
  return (
    <Bar
      value={progress}
      label={`${title}: ${Math.floor(progress)}% of the way to level ${skill.level + 1}`}
    />
  );
}
