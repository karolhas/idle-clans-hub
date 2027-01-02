import type { ReactNode } from "react";
import Pic from "./Pic";

const PICTURE_SIZE = 24;

interface FactProps {
  /** Path of a game picture, or an element. */
  icon: string | ReactNode;
  name: string;
  note?: ReactNode;
  children: ReactNode;
}

/** One fact in the grid under the name of a player or a clan. */
export default function Fact({ icon, name, note, children }: FactProps) {
  return (
    <div className="ic-fact">
      {typeof icon === "string" ? (
        <span className="ic-factpic">
          <Pic src={icon} size={PICTURE_SIZE} />
        </span>
      ) : (
        icon
      )}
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
