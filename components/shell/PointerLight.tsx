"use client";

import { useEffect } from "react";

/** Cards with a soft light under the pointer, see motion.css. */
const LIT_CARDS =
  ".ic-toolcard, .ic-itemcard, .ic-example, .ic-pcard-link, .ic-card";

/** Tells the card under the pointer where the pointer is. */
export default function PointerLight() {
  useEffect(() => {
    let frame = 0;
    const handleMove = ({ target, clientX, clientY, pointerType }: PointerEvent) => {
      if (pointerType !== "mouse" || !(target instanceof Element)) return;
      const card = target.closest<HTMLElement>(LIT_CARDS);
      if (!card) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { left, top } = card.getBoundingClientRect();
        card.style.setProperty("--light-x", `${Math.round(clientX - left)}px`);
        card.style.setProperty("--light-y", `${Math.round(clientY - top)}px`);
      });
    };
    document.addEventListener("pointermove", handleMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", handleMove);
    };
  }, []);

  return null;
}
