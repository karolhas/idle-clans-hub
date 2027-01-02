"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { EASE, wantsMotion } from "@/utils/preferences/motion";

const ENTER: Keyframe[] = [
  { opacity: 0, transform: "translateY(14px)" },
  { opacity: 1, transform: "none" },
];
const DURATION_MS = 420;
const STEP_MS = 45;
/** What is further down comes together with the last one. */
const MAX_STEPS = 6;

/**
 * Main column of the site; the parts of each new page fade in and rise a
 * little, one after another. The element itself stays, so that the page inside
 * keeps its own state.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);
  const shownPath = useRef(pathname);

  useLayoutEffect(() => {
    // The first page has nothing to change from
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    if (!mainRef.current || !wantsMotion()) return;

    Array.from(mainRef.current.children).forEach((part, index) =>
      part.animate?.(ENTER, {
        duration: DURATION_MS,
        delay: Math.min(index, MAX_STEPS) * STEP_MS,
        easing: EASE,
        fill: "backwards",
      })
    );
  }, [pathname]);

  return (
    <main ref={mainRef} id="content" className="ic-page">
      {children}
    </main>
  );
}
