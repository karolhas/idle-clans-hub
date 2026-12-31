import type { Metadata } from "next";
import ShopItems from "@/components/market/ShopItems";
import PricesNote from "@/components/market/PricesNote";
import PageHeader from "@/components/ui/PageHeader";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sell to the Game for Profit | Idle Clans Hub",
  description:
    "Idle Clans items that players sell for less than the game pays, with profit per item and in total.",
  alternates: { canonical: `${SITE_URL}/market/shop` },
};

export default function ShopPage() {
  return (
    <>
      <PageHeader title="Sell to the game">
        Items that players sell for less than the game pays. Buy them on the market
        and sell them to the game.
      </PageHeader>
      <ShopItems />
      <PricesNote />
    </>
  );
}
