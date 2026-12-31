"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { effectsStore } from "@/lib/store/preferences";

const ENTER: Keyframe[] = [
  { opacity: 0, transform: "translateY(8px)" },
  { opacity: 1, transform: "none" },
];
const TIMING = { duration: 240, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" };

const wantsMotion = () =>
  effectsStore.get() &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Main column of the site; each new page fades in and rises a little. The
 * element itself stays, so that the page inside keeps its own state.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mainRef = useRef<HTMLElement>(null);
  const shownPath = useRef(pathname);

  useLayoutEffect(() => {
    // The first page has nothing to change from
    if (shownPath.current === pathname) return;
    shownPath.current = pathname;
    if (wantsMotion()) mainRef.current?.animate?.(ENTER, TIMING);
  }, [pathname]);

  return (
    <main ref={mainRef} id="content" className="ic-page">
      {children}
    </main>
  );
}
