"use client";

import { usePathname } from "next/navigation";
import { useCallback, useRef, useState, type ReactNode } from "react";
import { useModalDismiss } from "@/hooks/useModalDismiss";

interface PopoverProps {
  /** Name of the button for screen readers. */
  label: string;
  button: ReactNode;
  buttonClassName: string;
  width: number;
  children: (close: () => void) => ReactNode;
}

/** Button in the top bar that opens a small panel under it. */
export default function Popover({
  label,
  button,
  buttonClassName,
  width,
  children,
}: PopoverProps) {
  const pathname = usePathname();
  // Remembering the page closes the panel as soon as the route changes
  const [openOn, setOpenOn] = useState<string | null>(null);
  const isOpen = openOn === pathname;
  const rootRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpenOn(null), []);

  useModalDismiss(rootRef, close, isOpen);

  return (
    <div ref={rootRef} className="ic-rel">
      <button
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => setOpenOn(isOpen ? null : pathname)}
        className={buttonClassName}
      >
        {button}
      </button>
      {isOpen && (
        <div className="ic-pop" style={{ right: 0, top: 54, width }}>
          {children(close)}
        </div>
      )}
    </div>
  );
}
