import type { ReactNode } from "react";

interface PanelProps {
  title: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export default function Panel({
  title,
  action,
  className = "",
  children,
}: PanelProps) {
  return (
    <section className={`ic-panel ${className}`}>
      <div className="ic-panel-head">
        <h2 className="ic-h2">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
