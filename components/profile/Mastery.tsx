import Bar from "@/components/ui/Bar";
import {
  countTrueMasters,
  getMasteryProgress,
  type SkillStats,
} from "@/utils/player/playerStats";

/** How close the skills are to 500M XP each, the last goal in the game. */
export default function Mastery({ skills }: { skills: SkillStats[] }) {
  const progress = getMasteryProgress(skills);
  const text = `${progress.toFixed(1)}%`;
  return (
    <div className="ic-mast">
      <p className="flex items-baseline justify-between gap-3">
        <span className="ic-small ic-soft">500M XP in every skill</span>
        <span className="ic-figure-sm">{text}</span>
      </p>
      <Bar
        value={progress}
        label={`${text} of 500M XP in every skill`}
        className="ic-bar-lg"
      />
      <p className="ic-small ic-soft">
        {countTrueMasters(skills)} of {skills.length} True Masters
      </p>
    </div>
  );
}
