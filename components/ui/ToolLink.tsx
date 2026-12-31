import type { IconType } from "react-icons";
import { TbChevronRight, TbExternalLink } from "react-icons/tb";
import IntentLink from "./IntentLink";

const ARROW_SIZE = 18;

interface ToolLinkProps {
  title: string;
  description: string;
  href: string;
  icon: IconType;
  /** Leads outside of the Hub. */
  isExternal?: boolean;
}

/** Line of a list of pages: icon, name and what is there. */
export default function ToolLink({
  title,
  description,
  href,
  icon: Icon,
  isExternal = false,
}: ToolLinkProps) {
  const newTab = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <IntentLink href={href} className="ic-tool" {...(isExternal && newTab)}>
      <Icon />
      <span>
        <span className="ic-strong block">{title}</span>
        <span className="ic-small ic-muted">{description}</span>
      </span>
      {isExternal ? (
        <TbExternalLink size={ARROW_SIZE} />
      ) : (
        <TbChevronRight size={ARROW_SIZE} />
      )}
    </IntentLink>
  );
}
