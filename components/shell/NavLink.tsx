"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getActivePage, type NavPage } from "@/utils/navigation";

interface NavLinkProps {
  page: NavPage;
  className: string;
  iconSize?: number;
  onClick?: () => void;
}

/** Link in the side menu or in the phone menu; marks the page you are on. */
export default function NavLink({
  page: { href, title, icon: Icon },
  className,
  iconSize = 20,
  onClick,
}: NavLinkProps) {
  const isActive = getActivePage(usePathname()) === href;

  return (
    <Link
      href={href}
      title={title}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className={className}
    >
      <Icon size={iconSize} />
      <span>{title}</span>
    </Link>
  );
}
