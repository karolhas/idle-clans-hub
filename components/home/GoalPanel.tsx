import Bar from "@/components/ui/Bar";
import Pic from "@/components/ui/Pic";
import { capitalize, formatNumber } from "@/utils/format";
import { getGoal } from "@/utils/player/goals";
import type { SkillStats } from "@/utils/player/playerStats";
import { TRUE_MASTER_XP } from "@/utils/player/prestige";
import Image from "next/image";
import SkillGoalRow from "./SkillGoalRow";

const CLOSEST_SKILLS = 4;
const BILLION = 1_000_000_000;

const toBillions = (xp: number) => `${(xp / BILLION).toFixed(2)}B`;

/** What the player is working towards, and which skills are the closest. */
export default function GoalPanel({ skills }: { skills: SkillStats[] }) {
  const { level, capeTier, skillXp, done, left, xpLeft, progress } =
    getGoal(skills);
  const isMastery = level === null;
  const allXp = skills.length * skillXp;

  return (
    <section className="ic-panel ic-goal">
      <div className="ic-goal-sum">
        <h2 className="ic-h2">
          {isMastery ? "True Mastery" : `Level ${level} cape`}
        </h2>
        <div className="mb-5 mt-4 flex items-center gap-4">
          <Image
            src={`/gameimages/completionist_cape_tier_${capeTier}.png`}
            alt=""
            width={52}
            height={72}
            className="h-[72px] w-[52px] object-contain"
          />
          <div>
            <p className="ic-figure">
              {isMastery
                ? `${progress.toFixed(1)}%`
                : `${done.length} of ${skills.length}`}
            </p>
            <p className="ic-small ic-soft">
              {isMastery
                ? "of the way to 500M XP in every skill"
                : `skills at level ${level} or higher`}
            </p>
          </div>
        </div>
        {isMastery ? (
          <ul
            aria-label="Progress of each skill to 500M XP"
            className="ic-strip ic-strip-bars"
          >
            {skills.map(({ name, xp }) => {
              const label = `${capitalize(name)}: ${((xp / TRUE_MASTER_XP) * 100).toFixed(1)}%`;
              return (
                <li key={name} title={label}>
                  <Pic src={`/skills/${name}.png`} size={32} />
                  <Bar
                    value={(xp / TRUE_MASTER_XP) * 100}
                    label={label}
                    className="ic-bar-mastery"
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <ul
            aria-label={`${done.length} of ${skills.length} skills at level ${level}`}
            className="ic-strip"
          >
            {[...done, ...left].map((skill) => {
              const title = capitalize(skill.name);
              const label = `${title}, level ${skill.level}`;
              return (
                <li
                  key={skill.name}
                  title={label}
                  className={skill.xp >= skillXp ? "" : "off"}
                >
                  <Pic src={`/skills/${skill.name}.png`} alt={label} size={32} />
                </li>
              );
            })}
          </ul>
        )}
        <p className="ic-small ic-muted mt-4">
          {isMastery
            ? `${toBillions(allXp - xpLeft)} of ${toBillions(allXp)} XP`
            : `${formatNumber(xpLeft)} XP left in total`}
        </p>
      </div>
      <div className="ic-goal-list">
        <h3 className="ic-h3">Closest first</h3>
        {left.length === 0 && (
          <p className="ic-soft mt-3">
            Every skill is there. Only places in the rankings are left.
          </p>
        )}
        <ul>
          {left.slice(0, CLOSEST_SKILLS).map((skill) => (
            <SkillGoalRow key={skill.name} skill={skill} goalXp={skillXp} />
          ))}
        </ul>
      </div>
    </section>
  );
}
