import type { ReactNode } from "react";
import PagePicture from "./PagePicture";

interface PageHeaderProps {
  title: ReactNode;
  children?: ReactNode;
  /** Shown on the right, or below on a phone. */
  action?: ReactNode;
}

/** Title of a page with one sentence about it. */
export default function PageHeader({
  title,
  children,
  action,
}: PageHeaderProps) {
  return (
    <header className="ic-pagehead">
      <PagePicture />
      <div>
        <h1 className="ic-h1">{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {action}
    </header>
  );
}
