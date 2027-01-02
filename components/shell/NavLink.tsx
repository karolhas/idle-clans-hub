"use client";

import { usePathname } from "next/navigation";
import Art from "@/components/ui/Art";
import IntentLink from "@/components/ui/IntentLink";
import { getActivePage, type NavPage } from "@/utils/navigation";

interface NavLinkProps {
  page: NavPage;
  className: string;
  pictureSize?: number;
  onClick?: () => void;
}

/** Link in the side menu or in the phone menu; marks the page you are on. */
export default function NavLink({
  page: { href, title, picture },
  className,
  pictureSize = 24,
  onClick,
}: NavLinkProps) {
  const isActive = getActivePage(usePathname()) === href;

  return (
    <IntentLink
      href={href}
      title={title}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className={className}
    >
      <Art src={picture} size={pictureSize} />
      <span>{title}</span>
    </IntentLink>
  );
}
