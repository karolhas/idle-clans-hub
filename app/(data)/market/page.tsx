import type { Metadata } from "next";
import UnderpricedItems from "@/components/market/UnderpricedItems";
import PricesNote from "@/components/market/PricesNote";
import PageHeader from "@/components/ui/PageHeader";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Market Deals | Idle Clans Hub",
  description:
    "Idle Clans items listed on the player market below their daily average price, updated live.",
  alternates: { canonical: `${SITE_URL}/market` },
};

export default function MarketPage() {
  return (
    <>
      <PageHeader title="Market deals">
        Items on the player market that cost less than their average of the last 24
        hours.
      </PageHeader>
      <UnderpricedItems />
      <PricesNote />
    </>
  );
}
