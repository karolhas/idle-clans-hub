import ToolCard from "@/components/ui/ToolCard";
import { NAV_GROUPS } from "@/utils/navigation";

export const CALCULATORS = NAV_GROUPS.find(
  ({ title }) => title === "Calculators"
)!;

/** The calculators, one click from the home page. */
export const MainTools = () => (
  <nav aria-label={CALCULATORS.title} className="ic-toolcards ic-arrive">
    {CALCULATORS.pages.map((page) => (
      <ToolCard key={page.href} {...page} />
    ))}
  </nav>
);
