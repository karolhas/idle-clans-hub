import Link from "next/link";
import { TbChevronRight } from "react-icons/tb";

/** Leads from a panel to the page with everything. */
export default function PanelLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <Link href={href} prefetch={false} className="ic-btn ic-btn-sm ic-btn-quiet">
      {children}
      <TbChevronRight size={16} />
    </Link>
  );
}
