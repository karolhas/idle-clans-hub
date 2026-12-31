import { TbArrowsSort, TbChevronDown, TbChevronUp } from "react-icons/tb";

const ICON_SIZE = 15;

export type SortDirection = "asc" | "desc";

interface SortButtonProps {
  children: string;
  /** Null when the table is sorted by another column. */
  direction: SortDirection | null;
  onClick: () => void;
}

/** Name of a column that sorts the table by it. */
export default function SortButton({
  children,
  direction,
  onClick,
}: SortButtonProps) {
  const icons = {
    asc: <TbChevronUp size={ICON_SIZE} />,
    desc: <TbChevronDown size={ICON_SIZE} />,
  };
  return (
    <button
      type="button"
      data-on={direction !== null}
      onClick={onClick}
      className="ic-sort"
    >
      {children}
      {direction ? icons[direction] : <TbArrowsSort size={ICON_SIZE} />}
    </button>
  );
}
