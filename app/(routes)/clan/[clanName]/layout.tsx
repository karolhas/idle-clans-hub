import type { Metadata } from "next";

// No profile is built in advance: each one is rendered on its first visit and
// then cached. The browser loads the live data.
export const generateStaticParams = () => [];

export async function generateMetadata({
    params,
}: {
    params: Promise<{ clanName: string }>;
}): Promise<Metadata> {
    const { clanName } = await params;
    return { title: `${decodeURIComponent(clanName)} — Idle Clans` };
}

export default function ClanLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <>{children}</>;
}
