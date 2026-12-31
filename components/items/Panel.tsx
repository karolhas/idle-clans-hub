import type { ReactNode } from "react";

export default function Panel({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/5 p-5 md:p-6">
      <h2 className="text-lg font-bold text-emerald-400 mb-4">{title}</h2>
      {children}
    </section>
  );
}
