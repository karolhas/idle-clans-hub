import type { ReactNode } from "react";
import { TbChevronDown } from "react-icons/tb";

interface FoldPanelProps {
  title: string;
  /** What is set inside, so the panel can stay closed. */
  summary: string;
  children: ReactNode;
}

/** Panel for settings that rarely change, closed until it is needed. */
export default function FoldPanel({
  title,
  summary,
  children,
}: FoldPanelProps) {
  return (
    <details className="ic-panel ic-fold">
      <summary>
        <span className="min-w-0 flex-1">
          <span className="ic-h3 block">{title}</span>
          <span className="ic-small ic-muted block">{summary}</span>
        </span>
        <TbChevronDown size={20} aria-hidden="true" />
      </summary>
      <div className="ic-fold-body">{children}</div>
    </details>
  );
}
