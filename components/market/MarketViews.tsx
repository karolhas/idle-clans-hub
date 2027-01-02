import Link from "next/link";
import SlideMark from "@/components/ui/SlideMark";

const VIEWS = [
  { id: "deals", label: "Below average", href: "/market" },
  { id: "shop", label: "Sell to the game", href: "/market/shop" },
  { id: "ritual", label: "Ritual power", href: "/market/ritual" },
] as const;

type MarketView = (typeof VIEWS)[number]["id"];

/** Switches between the kinds of deals. */
export default function MarketViews({ current }: { current: MarketView }) {
  return (
    <nav aria-label="Kind of deal" className="ic-seg">
      {VIEWS.map(({ id, label, href }) => (
        <Link
          key={id}
          href={href}
          aria-current={id === current ? "page" : undefined}
        >
          {id === current && <SlideMark group="kinds of deals" />}
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
