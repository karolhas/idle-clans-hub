import type { Metadata } from "next";
import { Suspense } from "react";
import SearchForm from "@/components/search/SearchForm";
import SearchInterface from "@/components/search/SearchInterface";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Search Players & Clans | Idle Clans Hub",
  description:
    "Search for any Idle Clans player or clan. View skill levels, PvM stats, equipment, clan upgrades, and activity logs instantly.",
};

export default function SearchPage() {
  return (
    <>
      <PageHeader title="Search">
        Type the exact in-game name of a player or a clan.
      </PageHeader>
      {/* Old links have the name in ?q=, which only the browser knows */}
      <Suspense fallback={<SearchForm />}>
        <SearchInterface />
      </Suspense>
      <section className="ic-soft max-w-[72ch]">
        <h2 className="ic-h3 mb-1 text-ink">What you will find</h2>
        <p>
          Player profiles show skill levels and ranks, XP gained in the last
          day and week, boss kills, worn gear, local market upgrades and clan
          logs. Clan profiles show members, skills, upgrades, activity and Clan
          Cup results. Everything is read live from the official Idle Clans API.
        </p>
      </section>
    </>
  );
}
