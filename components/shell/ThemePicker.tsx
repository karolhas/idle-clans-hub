"use client";

import Pic from "@/components/ui/Pic";
import { effectsStore, themeStore } from "@/lib/store/preferences";
import { revealTheme } from "@/utils/preferences/themeReveal";
import { THEMES } from "@/utils/preferences/themes";

/** All themes as gemstones, with the switch for animated effects. */
export default function ThemePicker() {
  const theme = themeStore.use();
  const hasEffects = effectsStore.use();

  return (
    <>
      <div role="radiogroup" aria-label="Theme" className="ic-gems">
        {THEMES.map(({ id, name, image }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={id === theme}
            onClick={({ currentTarget }) => revealTheme(id, currentTarget)}
            className="ic-gem"
          >
            <Pic src={`/gameimages/${image}.png`} size={40} />
            {name}
          </button>
        ))}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={hasEffects}
        onClick={() => effectsStore.set(!hasEffects)}
        className="ic-switch"
      >
        <span>
          <span className="ic-strong block">Animated effects</span>
          <span className="ic-cap ic-muted">
            Moving pictures, sparks and page transitions
          </span>
        </span>
        <i aria-hidden="true" />
      </button>
    </>
  );
}
