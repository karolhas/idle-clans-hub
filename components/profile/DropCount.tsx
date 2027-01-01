"use client";

import { TbMinus, TbPlus } from "react-icons/tb";
import { saveDropCount } from "@/lib/store/dropCounts";
import { MAX_COUNT } from "@/utils/bosses/dropCounts";

const ICON_SIZE = 18;

interface DropCountProps {
  username: string;
  itemId: number;
  itemName: string;
  /** Missing until the player fills it in. */
  count?: number;
}

/** How many of a drop the player got. Empty is not the same as none. */
export default function DropCount({
  username,
  itemId,
  itemName,
  count,
}: DropCountProps) {
  const save = (value: number | null) => saveDropCount(username, itemId, value);

  return (
    <span className="ic-count">
      <button
        type="button"
        aria-label={`One ${itemName} less`}
        disabled={count === undefined}
        // Below none there is only "not filled in"
        onClick={() => save(count ? count - 1 : null)}
        className="ic-iconbtn"
      >
        <TbMinus size={ICON_SIZE} />
      </button>
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={`Number of ${itemName} you got`}
        placeholder="?"
        maxLength={String(MAX_COUNT).length}
        value={count ?? ""}
        onChange={({ target }) => {
          const digits = target.value.replace(/\D/g, "");
          save(digits ? Number(digits) : null);
        }}
      />
      <button
        type="button"
        aria-label={`One ${itemName} more`}
        onClick={() => save(Math.min(MAX_COUNT, (count ?? 0) + 1))}
        className="ic-iconbtn"
      >
        <TbPlus size={ICON_SIZE} />
      </button>
    </span>
  );
}
