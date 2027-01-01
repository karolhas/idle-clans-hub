import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isTheme } from "@/utils/preferences/themes";
import { getProfileMetadata } from "@/utils/share/profileMetadata";
import PlayerPage from "../page";

interface SharedPlayerPageProps {
  params: Promise<{ playerName: string; theme: string }>;
}

// Rendered on the first visit and then cached, like the profile itself
export const generateStaticParams = () => [];

export async function generateMetadata({
  params,
}: SharedPlayerPageProps): Promise<Metadata> {
  const { playerName, theme } = await params;
  if (!isTheme(theme)) notFound();
  return getProfileMetadata("player", decodeURIComponent(playerName), theme);
}

/** The same profile; only the card that chats show has other colours. */
export default async function SharedPlayerPage({ params }: SharedPlayerPageProps) {
  if (!isTheme((await params).theme)) notFound();
  return <PlayerPage />;
}
