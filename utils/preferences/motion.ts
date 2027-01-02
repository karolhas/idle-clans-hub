import { effectsStore } from "@/lib/store/preferences";

/** Slows down gently at the end; the same curve as --ease in motion.css. */
export const EASE = "cubic-bezier(0.22, 0.8, 0.24, 1)";

/** The player did not turn off effects here or in the system. */
export const wantsMotion = (): boolean =>
  effectsStore.get() &&
  typeof window.matchMedia === "function" &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
