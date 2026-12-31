import type { Metadata } from "next";
import ItemList from "@/components/items/ItemList";
import PageHeader from "@/components/ui/PageHeader";
import { SITE_URL } from "@/lib/site";

const TITLE = "Item Prices & Recipes | Idle Clans Hub";
const DESCRIPTION =
  "Live market prices of every tradeable item in Idle Clans, with price history, buy and sell offers, and recipes.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/items` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/items`,
    siteName: "Idle Clans Hub",
    type: "website",
  },
  twitter: { card: "summary", title: TITLE, description: DESCRIPTION },
};

export default function ItemsPage() {
  return (
    <>
      <PageHeader title="Item prices">
        Every item players can trade. Open one to see its price history, current
        offers and recipes.
      </PageHeader>
      <ItemList />
    </>
  );
}
