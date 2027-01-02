"use client";

import { useLayoutEffect, useRef } from "react";
import { EASE, wantsMotion } from "@/utils/preferences/motion";

const DURATION_MS = 460;
const STRETCHED_HEIGHT = 0.72;
/** An older place belongs to a list that is no longer on the page. */
const SAME_CHANGE_MS = 120;

interface Place {
  rect: DOMRect;
  leftAt: number;
}

const lastPlaces = new Map<string, Place>();

const toFrame = (place: DOMRect, origin: DOMRect): Keyframe => ({
  transform: `translate(${place.x - origin.x}px, ${place.y - origin.y}px)`,
  width: `${place.width}px`,
  height: `${place.height}px`,
});

/** On its way the mark reaches over both places and gets thinner, like liquid. */
const getStretched = (from: DOMRect, to: DOMRect): DOMRect => {
  const x = Math.min(from.x, to.x);
  const height = to.height * STRETCHED_HEIGHT;
  return new DOMRect(
    x,
    to.y + (to.height - height) / 2,
    Math.max(from.right, to.right) - x,
    height
  );
};

/**
 * Background of the chosen item in a menu, in tabs or in a row of buttons. When
 * another item is chosen, it pours over from the one before.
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
          toFrame(last.rect, to),
          { ...toFrame(getStretched(last.rect, to), to), offset: 0.36 },
          toFrame(to, to),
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
