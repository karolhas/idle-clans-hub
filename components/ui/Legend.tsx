import type { Tier } from "@/utils/player/prestige";

interface LegendProps {
  label: string;
  steps: { tier: Tier; text: string }[];
}

/** Explains the colours of a tab. */
export default function Legend({ label, steps }: LegendProps) {
  return (
    <ul aria-label={label} className="ic-legend">
      {steps.map(({ tier, text }) => (
        <li key={tier} data-tier={tier}>
          <i />
          {text}
        </li>
      ))}
    </ul>
  );
}
