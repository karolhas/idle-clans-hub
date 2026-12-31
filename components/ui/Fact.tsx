import type { ReactNode } from "react";

interface FactProps {
  icon: ReactNode;
  name: string;
  note?: ReactNode;
  children: ReactNode;
}

/** One fact in the grid under the name of a player or a clan. */
export default function Fact({ icon, name, note, children }: FactProps) {
  return (
    <div className="ic-fact">
      {icon}
      <div>
        <dt>{name}</dt>
        <dd>
          {children}
          {note && <small>{note}</small>}
        </dd>
      </div>
    </div>
  );
}
