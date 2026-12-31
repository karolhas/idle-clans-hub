interface RecentNamesProps {
  title: string;
  names: string[];
  onPick: (name: string) => void;
  onClear: () => void;
}

/** Names searched before, one press away. */
export default function RecentNames({
  title,
  names,
  onPick,
  onClear,
}: RecentNamesProps) {
  if (names.length === 0) return null;
  return (
    <section>
      <div className="ic-sec">
        <h2 className="ic-h3">{title}</h2>
        <button
          type="button"
          onClick={onClear}
          className="ic-btn ic-btn-sm ic-btn-quiet"
        >
          Clear
        </button>
      </div>
      <ul className="flex flex-wrap gap-2">
        {names.map((name) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => onPick(name)}
              className="ic-btn ic-btn-sm"
            >
              {name}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
