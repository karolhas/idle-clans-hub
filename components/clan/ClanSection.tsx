import type { ReactNode } from "react";

interface ClanSectionProps<T> {
  title: string;
  icon: ReactNode;
  /** Names the switch for screen readers. */
  switchLabel: string;
  options: { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
  children: ReactNode;
}

/** Card on the clan page with a switch between views in its header. */
export default function ClanSection<T extends string | number>({
  title,
  icon,
  switchLabel,
  options,
  selected,
  onSelect,
  children,
}: ClanSectionProps<T>) {
  return (
    <section className="bg-white/5 p-4 sm:p-6 md:p-8 rounded-2xl border-2 border-white/10 backdrop-blur-xl shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-white/10 pb-4">
        <h3 className="flex items-center gap-3 text-2xl font-bold">
          <span className="text-emerald-500">{icon}</span>
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300">
            {title}
          </span>
        </h3>
        <div
          role="group"
          aria-label={switchLabel}
          className="flex bg-black/40 p-1 rounded-lg border border-white/10"
        >
          {options.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === selected}
              onClick={() => onSelect(value)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                value === selected
                  ? "bg-emerald-600 text-white"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {children}
    </section>
  );
}

export function ClanSectionStats({
  stats,
}: {
  stats: { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="flex flex-wrap gap-4 mb-6">
      {stats.map(({ label, value }) => (
        <div
          key={label}
          className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-lg border border-white/5"
        >
          <dt className="text-gray-400 text-sm">{label}</dt>
          <dd className="flex items-center text-white font-bold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ClanSectionLoading({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-2">
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="h-11 bg-white/5 rounded-lg animate-pulse" />
      ))}
    </div>
  );
}
