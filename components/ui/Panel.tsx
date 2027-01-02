import type { ReactNode } from "react";
import Art from "./Art";

const PICTURE_SIZE = 30;

interface PanelProps {
  title: ReactNode;
  /** Path of a game picture shown before the title. */
  picture?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export default function Panel({
  title,
  picture,
  action,
  className = "",
  children,
}: PanelProps) {
  return (
    <section className={`ic-panel ${className}`}>
      <div className="ic-panel-head">
        <h2 className="ic-h2">
          {picture && <Art src={picture} size={PICTURE_SIZE} />}
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}
