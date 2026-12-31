"use client";

import Link from "next/link";
import { useState, type ComponentProps } from "react";

/**
 * Loads its page in advance only once the player points at it. Menus show many
 * links at once, so by default every visit would load all of those pages.
 */
export default function IntentLink(
  props: Omit<ComponentProps<typeof Link>, "prefetch">
) {
  const [isIntended, setIsIntended] = useState(false);
  const intend = () => setIsIntended(true);

  return (
    <Link
      {...props}
      prefetch={isIntended ? null : false}
      onMouseEnter={intend}
      onFocus={intend}
      onTouchStart={intend}
    />
  );
}
