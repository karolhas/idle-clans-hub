"use client";

import { useLayoutEffect, useRef } from "react";
import { EASE, wantsMotion } from "@/utils/preferences/motion";

const DURATION_MS = 380;
/** An older place belongs to a list that is no longer on the page. */
const SAME_CHANGE_MS = 120;

interface Place {
  rect: DOMRect;
  leftAt: number;
}

const lastPlaces = new Map<string, Place>();

const toFrame = ({ width, height }: DOMRect, x: number, y: number): Keyframe => ({
  transform: `translate(${x}px, ${y}px)`,
  width: `${width}px`,
  height: `${height}px`,
});

/**
 * Background of the chosen item in a menu, in tabs or in a row of buttons. When
 * another item is chosen, it slides over from the one before.
 */
export default function SlideMark({ group }: { group: string }) {
  const markRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const mark = markRef.current;
    if (!mark) return;

    const last = lastPlaces.get(group);
    const to = mark.getBoundingClientRect();
    const isSameChange =
      last && performance.now() - last.leftAt < SAME_CHANGE_MS;
    if (isSameChange && last.rect.width && to.width && wantsMotion()) {
      mark.animate?.(
        [
          toFrame(last.rect, last.rect.x - to.x, last.rect.y - to.y),
          toFrame(to, 0, 0),
        ],
        { duration: DURATION_MS, easing: EASE }
      );
    }

    return () => {
      lastPlaces.set(group, {
        rect: mark.getBoundingClientRect(),
        leftAt: performance.now(),
      });
    };
  }, [group]);

  return <i ref={markRef} aria-hidden="true" className="ic-mark" />;
}
