import type { ReactNode } from "react";

export interface SelectOption<T extends string | number> {
  value: T;
  label: string;
  isDisabled?: boolean;
}

interface SelectProps<T extends string | number> {
  id: string;
  label: string;
  options: readonly SelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** The label is only for screen readers. */
  isLabelHidden?: boolean;
  isDisabled?: boolean;
  /** Said under the list. */
  note?: ReactNode;
  className?: string;
}

/** Label and a list of options; values keep their type. */
export default function Select<T extends string | number>({
  id,
  label,
  options,
  value,
  onChange,
  isLabelHidden = false,
  isDisabled = false,
  note,
  className = "",
}: SelectProps<T>) {
  return (
    <div className={className}>
      <label htmlFor={id} className={isLabelHidden ? "ic-vh" : "ic-label"}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={isDisabled}
        onChange={(event) => {
          const chosen = options.find(
            (option) => String(option.value) === event.target.value
          );
          if (chosen) onChange(chosen.value);
        }}
        className="ic-select"
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.isDisabled}
          >
            {option.label}
          </option>
        ))}
      </select>
      {note && <p className="ic-small ic-muted mt-1.5">{note}</p>}
    </div>
  );
}
