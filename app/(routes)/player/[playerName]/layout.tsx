import type { Metadata } from "next";
import { getProfileMetadata } from "@/utils/share/profileMetadata";

// No profile is built in advance: each one is rendered on its first visit and
// then cached. The browser loads the live data.
export const generateStaticParams = () => [];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ playerName: string }>;
}): Promise<Metadata> {
  const { playerName } = await params;
  return getProfileMetadata("player", decodeURIComponent(playerName));
}

export default function PlayerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
