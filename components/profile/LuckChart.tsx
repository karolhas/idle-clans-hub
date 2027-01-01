import { formatNumber } from "@/utils/format";

const MAX_BARS = 42;
const MAX_LABELS = 9;
/** Numbers that fewer players have than this part of the top are cut off. */
const MIN_HEIGHT = 0.005;

interface LuckChartProps {
  /** Share of players with each number of drops. */
  distribution: number[];
  /** What most players have. */
  usual: [number, number];
  count?: number;
}

interface LuckBar {
  from: number;
  to: number;
  share: number;
}

/** Bars of the numbers worth showing, a few together when there are many. */
export function getBars(distribution: number[], count?: number): LuckBar[] {
  const visible = Math.max(...distribution) * MIN_HEIGHT;
  const first = distribution.findIndex((share) => share >= visible);
  const last = distribution.findLastIndex((share) => share >= visible);
  // The player's own bar stays in the picture, unless it is far away
  const reach = last - first + 1;
  const isNear =
    count !== undefined && count >= first - reach && count <= last + reach;
  const start = isNear ? Math.min(first, count) : first;
  const end = isNear ? Math.max(last, count) : last;

  const width = Math.ceil((end - start + 1) / MAX_BARS);
  const bars: LuckBar[] = [];
  for (let from = start; from <= end; from += width) {
    const to = from + width - 1;
    const share = distribution
      .slice(from, to + 1)
      .reduce((sum, value) => sum + value, 0);
    bars.push({ from, to, share });
  }
  return bars;
}

export default function LuckChart({
  distribution,
  usual: [low, high],
  count,
}: LuckChartProps) {
  const bars = getBars(distribution, count);
  const top = Math.max(...bars.map(({ share }) => share));
  const labelStep = Math.ceil(bars.length / MAX_LABELS);

  const getKind = ({ from, to }: LuckBar) => {
    if (count !== undefined && count >= from && count <= to) return "mine";
    return to >= low && from <= high ? "usual" : undefined;
  };

  return (
    <figure className="min-w-0">
      <div aria-hidden="true" className="ic-luckbars">
        {bars.map((bar, index) => {
          const kind = getKind(bar);
          return (
            <div key={bar.from} data-kind={kind}>
              <div>
                <i style={{ height: `${(bar.share / top) * 100}%` }}>
                  {kind === "mine" && <b>You</b>}
                </i>
              </div>
              <span>
                {index % labelStep === 0 ? formatNumber(bar.from) : "\u00a0"}
              </span>
            </div>
          );
        })}
      </div>
      <figcaption className="ic-small ic-muted mt-1">
        Gemstones that players with the same number of kills would have. The
        taller the bar, the more of them.
      </figcaption>
    </figure>
  );
}
