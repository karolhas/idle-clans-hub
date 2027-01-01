"use client";

import { useId, useState, type ReactNode } from "react";
import { TbChevronDown } from "react-icons/tb";

interface FoldProps {
  /** Always visible; a click on it opens and closes the rest. */
  trigger: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Part of a page that slides open and closed. */
export default function Fold({ trigger, className = "", children }: FoldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const bodyId = useId();

  return (
    <div className={`ic-fold ${className}`} data-open={isOpen}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={bodyId}
        onClick={() => setIsOpen(!isOpen)}
      >
        {trigger}
        <TbChevronDown size={20} aria-hidden="true" />
      </button>
      <div id={bodyId} className="ic-fold-body">
        <div>{children}</div>
      </div>
    </div>
  );
}
