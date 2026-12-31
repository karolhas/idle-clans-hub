import type { ReactNode } from "react";

interface ToggleProps {
  label: string;
  /** What the switch changes, said under the label. */
  note?: ReactNode;
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  className?: string;
}

export default function Toggle({
  label,
  note,
  isOn,
  onChange,
  className = "",
}: ToggleProps) {
  return (
    <label className={`ic-check ${className}`}>
      <input
        type="checkbox"
        checked={isOn}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>
        <span className={note ? "ic-strong block leading-5" : ""}>{label}</span>
        {note && <span className="ic-cap ic-muted block">{note}</span>}
      </span>
    </label>
  );
}
