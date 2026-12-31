"use client";

import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { TbX } from "react-icons/tb";
import { useWindow } from "@/hooks/useWindow";

interface WindowProps {
  title: ReactNode;
  subtitle?: ReactNode;
  image?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Shown under the content, always in view. */
  footer?: ReactNode;
  maxWidth?: number;
}

/** Window over the page, with a title and a close button. */
export default function Window({
  title,
  subtitle,
  image,
  onClose,
  children,
  footer,
  maxWidth,
}: WindowProps) {
  const windowRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useWindow(windowRef, onClose);

  return createPortal(
    <div className="ic-window">
      <div
        ref={windowRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{ maxWidth }}
        className="outline-none"
      >
        <div className="ic-window-head">
          {image}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="ic-h2">
              {title}
            </h2>
            {subtitle && <p className="ic-small ic-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="ic-iconbtn"
            aria-label="Close"
            onClick={onClose}
          >
            <TbX size={22} />
          </button>
        </div>
        <div className="ic-window-body">{children}</div>
        {footer}
      </div>
    </div>,
    document.body
  );
}
