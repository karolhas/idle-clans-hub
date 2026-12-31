"use client";

import { useEffect, type RefObject } from "react";
import { APP_ID } from "@/lib/site";
import { useModalDismiss } from "./useModalDismiss";

// A window can open another one, the page wakes up when the last one closes
let openWindows = 0;

/**
 * For windows drawn over the page: Escape or a click outside closes it, the
 * page behind cannot be reached, and focus returns to where it was.
 */
export function useWindow(
  windowRef: RefObject<HTMLElement | null>,
  onClose: () => void
) {
  useModalDismiss(windowRef, onClose);

  useEffect(() => {
    const app = document.getElementById(APP_ID);
    const previousFocus = document.activeElement;

    openWindows += 1;
    app?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";
    if (!windowRef.current?.contains(document.activeElement)) {
      windowRef.current?.focus();
    }

    return () => {
      openWindows -= 1;
      if (openWindows > 0) return;
      app?.removeAttribute("inert");
      document.body.style.overflow = "";
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [windowRef]);
}
