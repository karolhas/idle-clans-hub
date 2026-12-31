import type { Metadata } from "next";
import NewsList from "@/components/news/NewsList";
import PageHeader from "@/components/ui/PageHeader";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Game News | Idle Clans Hub",
  description:
    "The latest Idle Clans updates, patch notes and events from the developers of the game, in one place.",
  alternates: { canonical: `${SITE_URL}/news` },
};

export default function NewsPage() {
  return (
    <>
      <PageHeader title="Game news">
        Updates and events from the developers of Idle Clans.
      </PageHeader>
      <NewsList />
    </>
  );
}
