import Link from "next/link";
import { TbArrowLeft } from "react-icons/tb";

/** Leads one level up, above the title of a page. */
export default function BackLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <nav aria-label="Breadcrumb">
      <Link
        href={href}
        className="ic-small ic-soft inline-flex items-center gap-1.5 hover:text-accent-text"
      >
        <TbArrowLeft size={16} />
        {children}
      </Link>
    </nav>
  );
}
