"use client";

import { useId } from "react";
import SlideMark from "./SlideMark";

interface SegmentedProps<T extends string | number> {
  /** Names the group for screen readers. */
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** Row of buttons with one of them chosen. */
export default function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  className = "",
}: SegmentedProps<T>) {
  const markGroup = useId();

  return (
    <div role="group" aria-label={label} className={`ic-seg ${className}`}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.value === value && <SlideMark group={markGroup} />}
          <span>{option.label}</span>
        </button>
      ))}
    </div>
  );
}
