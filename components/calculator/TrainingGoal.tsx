"use client";

import Notice from "@/components/ui/Notice";
import Panel from "@/components/ui/Panel";
import Select from "@/components/ui/Select";
import Toggle from "@/components/ui/Toggle";
import { TARGET_LEVELS, type Training } from "@/utils/calculator/training";
import { capitalize } from "@/utils/format";
import { PICTURES } from "@/utils/pictures";

const SKILLS: Training["skill"][] = [
  "any",
  "attack",
  "strength",
  "defence",
  "archery",
  "magic",
  "health",
  "exterminating",
];

interface TrainingGoalProps {
  training: Training;
  onChange: (training: Training) => void;
  /** Level now and the one to reach; absent when any skill is fine. */
  level?: number;
  target?: number;
  onTargetChange: (target: number) => void;
  onAssignment: boolean;
  /** Combat style in the game that gives this XP. */
  styleName?: string;
  hasLoadouts: boolean;
  usesBestLoadout: boolean;
  onBestLoadoutChange: (isOn: boolean) => void;
  /** Said when the gear can't train the skill. */
  problem?: string;
}

/** The skill to train, and how the XP is shared. */
export default function TrainingGoal({
  training,
  onChange,
  level,
  target,
  onTargetChange,
  onAssignment,
  styleName,
  hasLoadouts,
  usesBestLoadout,
  onBestLoadoutChange,
  problem,
}: TrainingGoalProps) {
  return (
    <Panel title="Your goal" picture={PICTURES.skills}>
      <div className="ic-form">
        <Select
          id="trainedSkill"
          label="Skill to train"
          value={training.skill}
          onChange={(skill) => onChange({ ...training, skill })}
          options={SKILLS.map((skill) => ({
            value: skill,
            label:
              skill === "any"
                ? "Any combat skill"
                : skill === "exterminating" && !onAssignment
                  ? "Exterminating (only on assignments)"
                  : capitalize(skill),
            isDisabled: skill === "exterminating" && !onAssignment,
          }))}
        />
        <Select
          id="xpStyle"
          label="Combat XP goes to"
          value={training.mixed ? "mixed" : "one"}
          onChange={(style) =>
            onChange({ ...training, mixed: style === "mixed" })
          }
          options={[
            { value: "one", label: "One skill" },
            { value: "mixed", label: "All skills of the weapon" },
          ]}
          note={styleName && `${styleName} style in the game`}
        />
        {level !== undefined && target !== undefined && (
          <Select
            id="trainedLevel"
            label="Level to reach"
            value={target}
            onChange={onTargetChange}
            options={TARGET_LEVELS.filter(({ value }) => value > level)}
            note={`You are at level ${level}`}
          />
        )}
      </div>
      {hasLoadouts && (
        <Toggle
          className="mt-5"
          label="Use the best of my loadouts for each enemy"
          note="The one that kills the enemy fastest and can train this skill"
          isOn={usesBestLoadout}
          onChange={onBestLoadoutChange}
        />
      )}
      {problem && (
        <div className="mt-4">
          <Notice>{problem}</Notice>
        </div>
      )}
    </Panel>
  );
}
