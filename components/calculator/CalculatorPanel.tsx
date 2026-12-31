import type { ReactNode } from "react";

interface CalculatorPanelProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** Light panel that holds all cards of a calculator. */
export default function CalculatorPanel({
  title,
  subtitle,
  children,
}: CalculatorPanelProps) {
  return (
    <div className="bg-white/5 border border-white/10 p-4 sm:p-6 md:p-8 rounded-2xl shadow-2xl backdrop-blur-xl">
      <div className="mb-8 border-b border-white/5 pb-6">
        <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300">
          {title}
        </h2>
        <p className="text-gray-400">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

export function CalculatorCard({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`bg-black/60 p-4 sm:p-6 rounded-2xl border-2 border-white/10 relative backdrop-blur-md shadow-xl hover:border-teal-500/50 hover:shadow-teal-900/20 transition-all duration-300 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <h2
      className={`text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-teal-500 to-cyan-300 flex items-center gap-2 ${className}`}
    >
      <span className="w-2 h-2 shrink-0 rounded-full bg-teal-500" />
      {children}
    </h2>
  );
}

export const getClanLabel = (player: { guildName?: string | null }) =>
  player.guildName ? `Clan: ${player.guildName}` : "No Clan";
