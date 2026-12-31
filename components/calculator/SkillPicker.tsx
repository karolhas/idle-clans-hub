import Pic from "@/components/ui/Pic";
import type { SkillType } from "@/types/calculator.types";
import { capitalize } from "@/utils/format";

const PICTURE_SIZE = 36;

interface SkillPickerProps {
  /** Names the group for screen readers. */
  label: string;
  skills: SkillType[];
  value: SkillType | null;
  onChange: (skill: SkillType) => void;
  getImage: (skill: SkillType) => string;
}

export default function SkillPicker({
  label,
  skills,
  value,
  onChange,
  getImage,
}: SkillPickerProps) {
  return (
    <div role="group" aria-label={label} className="ic-skillpick">
      {skills.map((skill) => (
        <button
          key={skill}
          type="button"
          aria-pressed={skill === value}
          onClick={() => onChange(skill)}
        >
          <Pic src={getImage(skill)} size={PICTURE_SIZE} />
          {capitalize(skill)}
        </button>
      ))}
    </div>
  );
}
