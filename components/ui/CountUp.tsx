"use client";

import { useLayoutEffect, useRef } from "react";
import { formatNumber } from "@/utils/format";
import { wantsMotion } from "@/utils/preferences/motion";

const DURATION_MS = 1100;

const slowDown = (progress: number) => 1 - (1 - progress) ** 4;

interface CountUpProps {
  value: number;
  format?: (value: number) => string;
}

/** Number that runs up to its value, and from the old one to a new one. */
export default function CountUp({ value, format = formatNumber }: CountUpProps) {
  const numberRef = useRef<HTMLSpanElement>(null);
  const shownValue = useRef(0);

  useLayoutEffect(() => {
    const element = numberRef.current;
    const from = shownValue.current;
    if (!element || from === value || !wantsMotion()) {
      shownValue.current = value;
      return;
    }

    const startedAt = performance.now();
    let frame = 0;
    const show = (now: number) => {
      const progress = Math.min(1, Math.max(0, (now - startedAt) / DURATION_MS));
      shownValue.current = Math.round(from + (value - from) * slowDown(progress));
      element.textContent = format(shownValue.current);
      if (progress < 1) frame = requestAnimationFrame(show);
    };
    show(startedAt);
    return () => cancelAnimationFrame(frame);
    // A new function with the same number is no reason to count again
  }, [value]);

  return <span ref={numberRef}>{format(value)}</span>;
}
