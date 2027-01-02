import { flushSync } from "react-dom";
import { themeStore } from "@/lib/store/preferences";
import { EASE, wantsMotion } from "./motion";
import type { ThemeId } from "./themes";

const DURATION_MS = 620;

/** Changes the theme; the new colours spread in a circle from the gemstone. */
export const revealTheme = (theme: ThemeId, gemstone: Element) => {
  const change = () => themeStore.set(theme);
  if (!document.startViewTransition || !wantsMotion()) {
    change();
    return;
  }

  const { left, top, width, height } = gemstone.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  document
    .startViewTransition(() => flushSync(change))
    .ready.then(() =>
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0 at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: DURATION_MS,
          easing: EASE,
          pseudoElement: "::view-transition-new(root)",
        }
      )
    )
    // A second click ends the first change early, which is fine
    .catch(() => {});
};
