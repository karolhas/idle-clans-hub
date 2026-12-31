import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FaArrowLeft } from "react-icons/fa";
import ItemIcon from "@/components/items/ItemIcon";
import ItemMarket from "@/components/items/ItemMarket";
import ItemRecipes from "@/components/items/ItemRecipes";
import { fetchCachedAveragePrice } from "@/lib/api/itemMarket";
import { SITE_URL } from "@/lib/site";
import type { GameItem } from "@/utils/gamedata/items";
import { getItemBySlug, getItemSlug, getPageItems } from "@/utils/items/itemPages";
import { formatGoldPrice } from "@/utils/items/priceChart";

interface Props {
  params: Promise<{ slug: string }>;
}

// Only the sentence with the average price gets old: live prices are loaded by
// the browser. One day in seconds; Next.js needs a plain number here.
export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
  return getPageItems().map((item) => ({ slug: getItemSlug(item) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getItemBySlug(slug);
  if (!item) return {};

  const title = `${item.name} Price & Recipes | Idle Clans Hub`;
  const description = `${item.name} in Idle Clans: live market price, price history, buy and sell offers, how to get it and what it is used for.`;
  const url = `${SITE_URL}/items/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Idle Clans Hub", type: "website" },
    twitter: { card: "summary", title, description },
  };
}

function getSummary({ name, value, notSellable, ritualPower }: GameItem): string {
  const shop = notSellable
    ? `${name} can be traded with other players, but not sold to the game.`
    : `${name} can be traded with other players or sold to the game for ${formatGoldPrice(value)} gold.`;
  return ritualPower
    ? `${shop} Sacrificing one gives ${formatGoldPrice(ritualPower)} ritual power.`
    : shop;
}

const formatDay = (date: Date): string =>
  date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

export default async function ItemPage({ params }: Props) {
  const { slug } = await params;
  const item = getItemBySlug(slug);
  if (!item) notFound();

  const average = await fetchCachedAveragePrice(item.id);

  return (
    <main className="min-h-screen bg-[#031111] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <nav aria-label="Breadcrumb" className="text-sm">
          <Link
            href="/items"
            className="inline-flex items-center gap-1.5 text-gray-400 hover:text-emerald-400 transition-colors"
          >
            <FaArrowLeft className="w-3 h-3" />
            All items
          </Link>
        </nav>

        <header className="flex items-center gap-5 rounded-2xl border-2 border-emerald-700/30 bg-gradient-to-br from-[#001515] to-[#001212] p-6 md:p-8">
          <ItemIcon item={item} className="w-14 h-14 md:w-16 md:h-16" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-white">
              {item.name}
            </h1>
            <p className="mt-2 text-gray-400 max-w-3xl">
              {getSummary(item)}
              {average &&
                ` On ${formatDay(average.date)}, its average market price was ${formatGoldPrice(average.price)} gold.`}
            </p>
          </div>
        </header>

        <ItemMarket itemId={item.id} name={item.name} />
        <ItemRecipes itemId={item.id} name={item.name} />
      </div>
    </main>
  );
}
