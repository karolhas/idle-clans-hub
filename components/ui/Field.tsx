import type { InputHTMLAttributes, ReactNode } from "react";

interface FieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  id: string;
  label: string;
  /** Said under the field. */
  note?: ReactNode;
  onChange: (value: string) => void;
}

/** Text or number field with its label. */
export default function Field({
  id,
  label,
  note,
  onChange,
  ...input
}: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="ic-label">
        {label}
      </label>
      <input
        id={id}
        autoComplete="off"
        className="ic-input"
        onChange={(event) => onChange(event.target.value)}
        {...input}
      />
      {note && <p className="ic-small ic-muted mt-1.5">{note}</p>}
    </div>
  );
}
