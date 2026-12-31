import type { Metadata } from "next";
import { FaTags } from "react-icons/fa";
import ItemList from "@/components/items/ItemList";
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
    <main className="min-h-screen bg-[#031111] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="rounded-2xl border-2 border-emerald-700/30 bg-gradient-to-br from-[#001515] to-[#001212] p-6 md:p-8 mb-8">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 flex items-center gap-3">
            <FaTags className="text-emerald-400" />
            Item Prices
          </h1>
          <p className="text-gray-400 mt-2 max-w-2xl">
            Every item players can trade. Open one to see its price history,
            current offers and recipes.
          </p>
        </header>
        <ItemList />
      </div>
    </main>
  );
}
