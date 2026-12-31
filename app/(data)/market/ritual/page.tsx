import type { Metadata } from "next";
import RitualItems from "@/components/market/RitualItems";
import PricesNote from "@/components/market/PricesNote";
import PageHeader from "@/components/ui/PageHeader";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Cheapest Ritual Power | Idle Clans Hub",
  description:
    "The cheapest items to sacrifice for ritual power in Idle Clans, by gold per point of power.",
  alternates: { canonical: `${SITE_URL}/market/ritual` },
};

export default function RitualPage() {
  return (
    <>
      <PageHeader title="Ritual power">
        The cheapest items to buy and sacrifice for Invocation, by gold for one
        point of power.
      </PageHeader>
      <RitualItems />
      <PricesNote />
    </>
  );
}
