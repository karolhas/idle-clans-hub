interface BarProps {
  /** From 0 to 100. */
  value: number;
  /** What the bar shows, for screen readers. */
  label: string;
  className?: string;
}

const FULL = 100;

export default function Bar({ value, label, className = "" }: BarProps) {
  const width = Math.min(FULL, Math.max(0, value));
  return (
    <div role="img" aria-label={label} className={`ic-bar ${className}`}>
      <i style={{ width: `${width}%` }} />
    </div>
  );
}
