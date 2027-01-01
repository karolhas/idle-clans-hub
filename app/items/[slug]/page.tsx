import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ItemIcon from "@/components/items/ItemIcon";
import ItemMarket from "@/components/items/ItemMarket";
import ItemRecipes from "@/components/items/ItemRecipes";
import ItemSources from "@/components/items/ItemSources";
import BackLink from "@/components/ui/BackLink";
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
  const description = `${item.name} in Idle Clans: live market price, price history, buy and sell offers, where it drops, how to get it and what it is used for.`;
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
    <>
      <header>
        <BackLink href="/items">All items</BackLink>
        <div className="mt-4 flex items-center gap-5">
          <ItemIcon item={item} className="h-16 w-16" />
          <div>
            <h1 className="ic-h1">{item.name}</h1>
            <p className="ic-soft mt-1.5 max-w-[72ch]">
              {getSummary(item)}
              {average &&
                ` On ${formatDay(average.date)}, its average market price was ${formatGoldPrice(average.price)} gold.`}
            </p>
          </div>
        </div>
      </header>

      <ItemMarket itemId={item.id} name={item.name} />
      <ItemSources itemId={item.id} name={item.name} />
      <ItemRecipes itemId={item.id} name={item.name} />
    </>
  );
}
