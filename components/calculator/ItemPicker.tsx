import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { FaCheck, FaChevronDown, FaSearch } from "react-icons/fa";
import { getItemImage } from "@/utils/equipmentHelper";
import { getItem } from "@/utils/gamedata/items";

const WIDTH = 224;
const HEIGHT = 288;
const MIN_HEIGHT = 200;
const GAP = 8;

export interface ItemOption {
  id: number;
  name: string;
  /** Options of one group must be next to each other. */
  group?: string;
}

/** A line of the list: a group's header or an item, "Empty" without one. */
type Row =
  | { type: "group"; group: string; count: number }
  | { type: "item"; option?: ItemOption };

function getRows(options: ItemOption[], collapsed: string[]): Row[] {
  return options.flatMap((option, index): Row[] => {
    const { group } = option;
    const row: Row = { type: "item", option };
    if (!group) return [row];
    const rows = collapsed.includes(group) ? [] : [row];
    if (options[index - 1]?.group === group) return rows;
    const count = options.filter((other) => other.group === group).length;
    return [{ type: "group", group, count }, ...rows];
  });
}

interface ItemPickerProps {
  label: string;
  /** The button that opened the list. */
  anchor: HTMLElement;
  options: ItemOption[];
  selectedId?: number;
  collapsedGroups: string[];
  onToggleGroup: (group: string) => void;
  onPick: (id: number | undefined) => void;
  onClose: () => void;
}

/** Below the anchor, or above it when there is more room, always on screen. */
function getPosition(anchor: HTMLElement) {
  const rect = anchor.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const below = clientHeight - rect.bottom;
  const isAbove = below < MIN_HEIGHT + 2 * GAP && rect.top > below;
  const room = (isAbove ? rect.top : below) - 2 * GAP;
  const left = Math.max(GAP, Math.min(rect.left, clientWidth - WIDTH - GAP));
  return {
    left: left + window.scrollX,
    maxHeight: Math.max(MIN_HEIGHT, Math.min(HEIGHT, room)),
    ...(isAbove
      ? { top: rect.top + window.scrollY - GAP, transform: "translateY(-100%)" }
      : { top: rect.bottom + window.scrollY + GAP }),
  };
}

/** Searchable list of items with their pictures. */
export default function ItemPicker({
  label,
  anchor,
  options,
  selectedId,
  collapsedGroups,
  onToggleGroup,
  onPick,
  onClose,
}: ItemPickerProps) {
  const listId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [position] = useState(() => getPosition(anchor));
  const [query, setQuery] = useState("");

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = options.filter(({ name, group = "" }) => {
    const text = `${name} ${group}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
  // A search looks into collapsed groups too
  const isSearching = words.length > 0;
  const rows: Row[] = isSearching
    ? getRows(matches, [])
    : [{ type: "item" }, ...getRows(matches, collapsedGroups)];
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      rows.findIndex(
        (row) => row.type === "item" && row.option?.id === selectedId
      )
    )
  );
  const getOptionId = (index: number) => `${listId}-${index}`;

  useEffect(() => {
    // On touch screens the keyboard would cover the list
    const target = window.matchMedia("(hover: hover)").matches
      ? inputRef.current
      : panelRef.current;
    target?.focus({ preventScroll: true });

    const width = window.innerWidth;
    const closeOutside = (event: PointerEvent) => {
      const clicked = event.target as Node;
      // The anchor closes the list by itself
      if (!panelRef.current?.contains(clicked) && !anchor.contains(clicked)) {
        onClose();
      }
    };
    // The phone keyboard changes only the height
    const closeOnResize = () => {
      if (window.innerWidth !== width) onClose();
    };
    document.addEventListener("pointerdown", closeOutside);
    window.addEventListener("resize", closeOnResize);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      window.removeEventListener("resize", closeOnResize);
    };
  }, [anchor, onClose]);

  useEffect(() => {
    const option = document.getElementById(`${listId}-${active}`);
    const list = option?.closest<HTMLElement>("[role=listbox]");
    if (!option || !list) return;
    // Scrolls the list only, never the page
    const box = list.getBoundingClientRect();
    const row = option.getBoundingClientRect();
    if (row.top < box.top || row.bottom > box.bottom) {
      list.scrollTop += row.top - box.top - (box.height - row.height) / 2;
    }
  }, [active, listId]);

  const close = () => {
    onClose();
    anchor.focus({ preventScroll: true });
  };
  const pick = (id: number | undefined) => {
    onPick(id);
    close();
  };
  const choose = (row: Row | undefined) => {
    if (row?.type === "item") pick(row.option?.id);
    else if (row && !isSearching) onToggleGroup(row.group);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const last = rows.length - 1;
    if (event.key === "Escape" || event.key === "Tab") close();
    else if (event.key === "ArrowDown") setActive(active >= last ? 0 : active + 1);
    else if (event.key === "ArrowUp") setActive(active <= 0 ? last : active - 1);
    else if (event.key === "Enter") choose(rows[active]);
    else return;
    event.preventDefault();
  };

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-label={`Choose ${label}`}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      style={{ ...position, width: WIDTH }}
      className="absolute z-50 flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0a1f1f] shadow-2xl focus:outline-none"
    >
      <div className="relative p-1.5 border-b border-white/10">
        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded
          aria-controls={listId}
          aria-activedescendant={rows.length ? getOptionId(active) : undefined}
          aria-label={`Search ${label}`}
          autoComplete="off"
          spellCheck={false}
          placeholder="Search items..."
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            // The first match, below its group's header
            setActive(event.target.value.trim() && options[0]?.group ? 1 : 0);
          }}
          className="w-full pl-8 pr-2 py-1 text-base sm:text-xs bg-black/30 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
        />
      </div>

      <div
        id={listId}
        role="listbox"
        aria-label={label}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar p-1"
      >
        {rows.map((row, index) => {
          const rowProps = {
            id: getOptionId(index),
            role: "option",
            onClick: () => choose(row),
            onPointerMove: () => setActive(index),
          };
          const highlight = index === active ? "bg-white/10" : "";

          if (row.type === "group") {
            const isCollapsed =
              !isSearching && collapsedGroups.includes(row.group);
            return (
              <div
                key={row.group}
                {...rowProps}
                aria-selected={false}
                aria-label={`${row.group}, ${row.count} items${
                  isCollapsed ? ", collapsed" : ""
                }`}
                className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-[11px] font-semibold uppercase tracking-wider text-emerald-400 select-none ${
                  isSearching ? "" : "cursor-pointer"
                } ${highlight}`}
              >
                <span className="flex-1">
                  {row.group}{" "}
                  <span className="text-gray-500">[{row.count}]</span>
                </span>
                {!isSearching && (
                  <FaChevronDown
                    className={`w-2.5 h-2.5 text-gray-500 transition-transform ${
                      isCollapsed ? "-rotate-90" : ""
                    }`}
                  />
                )}
              </div>
            );
          }

          const { option } = row;
          const selected = option?.id === selectedId;
          const item = getItem(option?.id);
          return (
            <div
              key={option?.id ?? "empty"}
              {...rowProps}
              aria-selected={selected}
              className={`flex items-center gap-2 px-2 py-1.5 sm:py-1 rounded-md text-xs cursor-pointer ${
                index === active ? "text-white" : "text-gray-300"
              } ${highlight}`}
            >
              <span className="shrink-0 w-5 h-5 flex items-center justify-center text-gray-600">
                {item ? (
                  <Image
                    src={getItemImage(item)}
                    alt=""
                    width={20}
                    height={20}
                    className="w-5 h-5 object-contain"
                    unoptimized
                  />
                ) : (
                  "–"
                )}
              </span>
              <span className="flex-1 min-w-0">
                {option?.name ?? "Empty"}
              </span>
              {selected && (
                <FaCheck className="shrink-0 w-2.5 h-2.5 text-emerald-400" />
              )}
            </div>
          );
        })}
        {!rows.length && (
          <p className="px-2 py-4 text-center text-xs text-gray-500">
            No items found
          </p>
        )}
      </div>
    </div>,
    document.body
  );
}
