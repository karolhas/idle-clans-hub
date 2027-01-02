"use client";

import { usePathname } from "next/navigation";
import Art from "@/components/ui/Art";
import IntentLink from "@/components/ui/IntentLink";
import SlideMark from "@/components/ui/SlideMark";
import { getActivePage, type NavPage } from "@/utils/navigation";

interface NavLinkProps {
  page: NavPage;
  className: string;
  pictureSize?: number;
  /** Menu whose mark slides to the page that was opened. */
  markGroup?: string;
  onClick?: () => void;
}

/** Link in the side menu or in the phone menu; marks the page you are on. */
export default function NavLink({
  page: { href, title, picture, tint },
  className,
  pictureSize = 24,
  markGroup,
  onClick,
}: NavLinkProps) {
  const isActive = getActivePage(usePathname()) === href;

  return (
    <IntentLink
      href={href}
      title={title}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      data-tint={tint}
      className={className}
    >
      {isActive && markGroup && <SlideMark group={markGroup} />}
      <Art src={picture} size={pictureSize} />
      <span>{title}</span>
    </IntentLink>
  );
}
