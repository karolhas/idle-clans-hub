import type { ReactNode } from "react";

interface EmptyStateProps {
  title: ReactNode;
  children?: ReactNode;
  /** Set for failures, so that screen readers say it at once. */
  isError?: boolean;
}

/** Says why there is nothing to show and what to do about it. */
export default function EmptyState({
  title,
  children,
  isError = false,
}: EmptyStateProps) {
  return (
    <div role={isError ? "alert" : undefined} className="ic-empty">
      <p className="ic-h3">{title}</p>
      {children && <div className="ic-soft">{children}</div>}
    </div>
  );
}
