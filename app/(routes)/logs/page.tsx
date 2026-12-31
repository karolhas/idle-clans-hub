import type { Metadata } from "next";
import { Suspense } from "react";
import LogsViewer from "@/components/logs/LogsViewer";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Activity logs | Idle Clans Hub",
  description:
    "Clan logs of any Idle Clans player or clan: who joined, left, donated and used the vault.",
};

export default function LogsPage() {
  return (
    <>
      <PageHeader title="Activity logs">
        Who joined, left, donated and used the vault, in any clan.
      </PageHeader>
      {/* ?q= and ?mode= in the URL are only known in the browser */}
      <Suspense>
        <LogsViewer />
      </Suspense>
    </>
  );
}
