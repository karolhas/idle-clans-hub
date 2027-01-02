import { TbChevronRight } from "react-icons/tb";
import type { NavPage } from "@/utils/navigation";
import Art from "./Art";
import IntentLink from "./IntentLink";

const ARROW_SIZE = 18;
const PICTURE_SIZE = 56;

/** One of the main pages as a card with a big picture. */
export default function ToolCard({
  title,
  description,
  href,
  picture,
  tint,
}: NavPage) {
  return (
    <IntentLink href={href} data-tint={tint} className="ic-toolcard">
      <Art src={picture} size={PICTURE_SIZE} />
      <span className="ic-toolcard-words">
        <span className="ic-h3 block">{title}</span>
        <span className="ic-cap ic-soft block">{description}</span>
      </span>
      <TbChevronRight size={ARROW_SIZE} />
    </IntentLink>
  );
}
