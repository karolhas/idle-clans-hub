import type { ReactNode } from "react";
import Fold from "./Fold";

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
    <Fold
      className="ic-panel ic-fold-panel"
      trigger={
        <span className="min-w-0 flex-1">
          <span className="ic-h3 block">{title}</span>
          <span className="ic-small ic-muted block">{summary}</span>
        </span>
      }
    >
      <div className="pb-6">{children}</div>
    </Fold>
  );
}
