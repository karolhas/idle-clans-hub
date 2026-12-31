import type { Metadata } from "next";
import Link from "next/link";
import Rankings from "@/components/leaderboard/Rankings";
import PageHeader from "@/components/ui/PageHeader";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Rankings of Players, Clans & Pets | Idle Clans Hub",
  description:
    "Idle Clans leaderboards of players, clans and pets for every skill, boss and raid, also for ironmen and group ironmen.",
  alternates: { canonical: `${SITE_URL}/rankings` },
};

export default function RankingsPage() {
  return (
    <>
      <PageHeader title="Rankings">
        The best players, clans and pets in every skill, boss and raid. How to
        read them is in the{" "}
        <Link href="/guides/how-to-use-rankings" className="ic-link">
          rankings guide
        </Link>
        .
      </PageHeader>
      <Rankings />
    </>
  );
}
