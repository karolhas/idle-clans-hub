import type { Metadata } from "next";

// No profile is built in advance: each one is rendered on its first visit and
// then cached. The browser loads the live data.
export const generateStaticParams = () => [];

export async function generateMetadata({
    params,
}: {
    params: Promise<{ playerName: string }>;
}): Promise<Metadata> {
    const { playerName } = await params;
    return { title: `${decodeURIComponent(playerName)} — Idle Clans` };
}

export default function PlayerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
