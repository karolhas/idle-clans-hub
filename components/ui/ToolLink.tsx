import type { ReactNode } from "react";
import { TbChevronRight, TbExternalLink } from "react-icons/tb";
import type { Tint } from "@/utils/navigation";
import Art from "./Art";
import IntentLink from "./IntentLink";

const ARROW_SIZE = 18;
const PICTURE_SIZE = 34;

interface ToolLinkProps {
  title: string;
  description: string;
  href: string;
  /** Path of a game picture, or an icon of another site. */
  picture: string | ReactNode;
  tint?: Tint;
  /** Leads outside of the Hub. */
  isExternal?: boolean;
}

/** Line of a list of pages: picture, name and what is there. */
export default function ToolLink({
  title,
  description,
  href,
  picture,
  tint,
  isExternal = false,
}: ToolLinkProps) {
  const newTab = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <IntentLink
      href={href}
      data-tint={tint}
      className="ic-tool"
      {...(isExternal && newTab)}
    >
      {typeof picture === "string" ? (
        <Art src={picture} size={PICTURE_SIZE} />
      ) : (
        picture
      )}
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
