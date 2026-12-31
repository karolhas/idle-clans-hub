import type { ReactNode } from "react";
import { TbAlertTriangle } from "react-icons/tb";

interface NoticeProps {
  /** Something failed; screen readers say it at once. */
  isError?: boolean;
  children: ReactNode;
}

/** One sentence that changes how the rest of the page should be read. */
export default function Notice({ isError = false, children }: NoticeProps) {
  return (
    <p role={isError ? "alert" : undefined} className="ic-notice">
      <TbAlertTriangle size={20} />
      <span>{children}</span>
    </p>
  );
}
