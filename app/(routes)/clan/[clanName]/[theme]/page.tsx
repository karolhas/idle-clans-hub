import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isTheme } from "@/utils/preferences/themes";
import { getProfileMetadata } from "@/utils/share/profileMetadata";
import ClanPage from "../page";

interface SharedClanPageProps {
  params: Promise<{ clanName: string; theme: string }>;
}

// Rendered on the first visit and then cached, like the profile itself
export const generateStaticParams = () => [];

export async function generateMetadata({
  params,
}: SharedClanPageProps): Promise<Metadata> {
  const { clanName, theme } = await params;
  if (!isTheme(theme)) notFound();
  return getProfileMetadata("clan", decodeURIComponent(clanName), theme);
}

/** The same profile; only the card that chats show has other colours. */
export default async function SharedClanPage({ params }: SharedClanPageProps) {
  if (!isTheme((await params).theme)) notFound();
  return <ClanPage />;
}
