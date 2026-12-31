"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { PricePeriod, PricePoint } from "@/types/itemMarket.types";
import {
  BUCKET_MS,
  findNearestPoint,
  formatAxisTime,
  formatCompact,
  formatGoldPrice,
  formatPointTime,
  getTicks,
} from "@/utils/items/priceChart";

const LINE_COLOR = "#10b981";
const BAR_COLOR = "#64748b";
const GRID_COLOR = "rgba(255,255,255,0.08)";
const SURFACE_COLOR = "#0c1c1c";

const PRICE_HEIGHT = 220;
const VOLUME_HEIGHT = 56;
const MARGIN = { top: 12, right: 16, left: 56, bottom: 24 };
/** Room between the charts for the name of the lower one. */
const GAP = 34;
const VOLUME_TOP = MARGIN.top + PRICE_HEIGHT + GAP;
const VOLUME_BOTTOM = VOLUME_TOP + VOLUME_HEIGHT;
const HEIGHT = VOLUME_BOTTOM + MARGIN.bottom;

const MAX_BAR_WIDTH = 24;
const PIXELS_PER_LABEL = 90;
const TOOLTIP_WIDTH = 176;

interface PriceChartProps {
  points: PricePoint[];
  period: PricePeriod;
  /** Read by screen readers. */
  label: string;
}

/** Average price above the number of items sold, on the same time axis. */
export default function PriceChart({ points, period, label }: PriceChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width)
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const bucket = BUCKET_MS[period];
  // Every point is drawn in the middle of the time it covers
  const start = points[0].time;
  const duration = points[points.length - 1].time + bucket - start;
  const x = (time: number) =>
    MARGIN.left + ((time + bucket / 2 - start) / duration) * plotWidth;

  const averages = points.map(({ average }) => average);
  const ticks = getTicks(Math.min(...averages), Math.max(...averages));
  const [minPrice, maxPrice] = [ticks[0], ticks[ticks.length - 1]];
  const y = (price: number) =>
    MARGIN.top + (1 - (price - minPrice) / (maxPrice - minPrice)) * PRICE_HEIGHT;

  const maxVolume = Math.max(1, ...points.map(({ volume }) => volume));
  const barWidth = Math.min(
    MAX_BAR_WIDTH,
    Math.max(1, (bucket / duration) * plotWidth - 2)
  );

  const labelStep = Math.max(
    1,
    Math.ceil(points.length / Math.max(1, plotWidth / PIXELS_PER_LABEL))
  );

  // Another period can have fewer points
  const activePoint = activeIndex === null ? undefined : points[activeIndex];
  const lastPoint = points[points.length - 1];

  const handlePointer = (event: PointerEvent<SVGSVGElement>) => {
    const left = event.currentTarget.getBoundingClientRect().left;
    const ratio = (event.clientX - left - MARGIN.left) / plotWidth;
    setActiveIndex(
      findNearestPoint(points, start + ratio * duration - bucket / 2)
    );
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActiveIndex((index) =>
      Math.min(points.length - 1, Math.max(0, (index ?? points.length) + step))
    );
  };

  return (
    <div ref={containerRef} className="relative" style={{ height: HEIGHT }}>
      {plotWidth > 0 && (
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={label}
          tabIndex={0}
          className="block touch-pan-y rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => setActiveIndex(null)}
          onKeyDown={handleKeyDown}
          onBlur={() => setActiveIndex(null)}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={MARGIN.left}
                x2={width - MARGIN.right}
                y1={y(tick)}
                y2={y(tick)}
                stroke={GRID_COLOR}
              />
              <text
                x={MARGIN.left - 8}
                y={y(tick)}
                dy="0.32em"
                textAnchor="end"
                className="fill-gray-400 text-xs"
              >
                {formatCompact(tick)}
              </text>
            </g>
          ))}

          <text
            x={MARGIN.left}
            y={VOLUME_TOP - 8}
            className="fill-gray-400 text-xs"
          >
            Items sold
          </text>
          <text
            x={MARGIN.left - 8}
            y={VOLUME_TOP}
            dy="0.32em"
            textAnchor="end"
            className="fill-gray-400 text-xs"
          >
            {formatCompact(maxVolume)}
          </text>
          <line
            x1={MARGIN.left}
            x2={width - MARGIN.right}
            y1={VOLUME_BOTTOM}
            y2={VOLUME_BOTTOM}
            stroke={GRID_COLOR}
          />
          {points.map((point) => {
            const height = Math.max(1, (point.volume / maxVolume) * VOLUME_HEIGHT);
            return (
              <rect
                key={point.time}
                x={x(point.time) - barWidth / 2}
                y={VOLUME_BOTTOM - height}
                width={barWidth}
                height={height}
                rx={Math.min(2, barWidth / 2, height / 2)}
                fill={BAR_COLOR}
                opacity={activePoint && activePoint !== point ? 0.5 : 1}
              />
            );
          })}

          {points.map(({ time }, index) =>
            // Counted from the end, so that the newest point has a label
            (points.length - 1 - index) % labelStep === 0 &&
            x(time) > MARGIN.left + 12 ? (
              <text
                key={time}
                x={Math.min(x(time), width - MARGIN.right - 14)}
                y={HEIGHT - 6}
                textAnchor="middle"
                className="fill-gray-400 text-xs"
              >
                {formatAxisTime(time, period)}
              </text>
            ) : null
          )}

          {activePoint && (
            <line
              x1={x(activePoint.time)}
              x2={x(activePoint.time)}
              y1={MARGIN.top}
              y2={VOLUME_BOTTOM}
              stroke="rgba(255,255,255,0.3)"
            />
          )}
          <polyline
            points={points.map((p) => `${x(p.time)},${y(p.average)}`).join(" ")}
            fill="none"
            stroke={LINE_COLOR}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle
            cx={x((activePoint ?? lastPoint).time)}
            cy={y((activePoint ?? lastPoint).average)}
            r={4}
            fill={LINE_COLOR}
            stroke={SURFACE_COLOR}
            strokeWidth={2}
          />
        </svg>
      )}

      {activePoint && (
        <div
          role="status"
          className="absolute top-0 z-10 pointer-events-none rounded-lg border border-white/10 bg-[#062020] px-3 py-2 text-xs shadow-xl"
          style={{
            width: TOOLTIP_WIDTH,
            left:
              x(activePoint.time) + TOOLTIP_WIDTH + 12 > width
                ? Math.max(0, x(activePoint.time) - TOOLTIP_WIDTH - 12)
                : x(activePoint.time) + 12,
          }}
        >
          <div className="text-gray-400 mb-1">
            {formatPointTime(activePoint.time, period)}
          </div>
          <TooltipRow label="Average" value={activePoint.average} />
          <TooltipRow label="Lowest" value={activePoint.low} />
          <TooltipRow label="Highest" value={activePoint.high} />
          <TooltipRow label="Items sold" value={activePoint.volume} />
        </div>
      )}
    </div>
  );
}

function TooltipRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="text-gray-400">{label}</span>
      <span className="text-white font-semibold">{formatGoldPrice(value)}</span>
    </div>
  );
}
