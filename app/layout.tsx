import type { Metadata } from "next";
import { Zalando_Sans, Zalando_Sans_Expanded } from "next/font/google";
import "./styles/base.css";
import "./styles/tokens.css";
import "./styles/hub.css";
import "./styles/scene.css";
import "./styles/motion.css";
import "./globals.css";
import AppShell from "@/components/shell/AppShell";
import CookieBanner from "@/components/shell/CookieBanner";
import { PRE_PAINT_SCRIPT } from "@/utils/preferences/prePaintScript";
import { Providers } from "./providers";

const textFont = Zalando_Sans({
  // Other letters load only on pages that show them
  subsets: ["latin"],
  variable: "--font-zalando",
  display: "swap",
  // Next has no measurements of this font for a matching fallback
  adjustFontFallback: false,
});

const displayFont = Zalando_Sans_Expanded({
  subsets: ["latin"],
  variable: "--font-zalando-expanded",
  display: "swap",
  // Next has no measurements of this font for a matching fallback
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Idle Clans Hub | Player Search, Stats & Guides",
  description:
    "Your go-to resource for Idle Clans - search player statistics, track skill levels, browse market upgrades, and read comprehensive guides written by experienced players.",
  keywords:
    "Idle Clans, player finder, game stats, skills tracker, local market upgrades, MMORPG stats, Idle Clans guides, skill guides, beginner tutorials, boss strategies, clan management",
  authors: [{ name: "Idle Clans Hub" }],
  openGraph: {
    title: "Idle Clans Hub | Player Search, Stats & Guides",
    description:
      "Search player statistics, track skill levels, browse market upgrades and read comprehensive Idle Clans guides",
    type: "website",
    siteName: "Idle Clans Hub",
  },
  twitter: {
    card: "summary_large_image",
    title: "Idle Clans Hub | Player Search, Stats & Guides",
    description:
      "Search player statistics, track skill levels, browse market upgrades and read comprehensive Idle Clans guides",
  },
  robots: "index, follow",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The script below adds the player's choices to <html> before React starts
    <html
      lang="en"
      className={`${textFont.variable} ${displayFont.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta
          name="google-adsense-account"
          content="ca-pub-6722789074992707"
        />
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
      </head>
      <body className="ic">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
        <CookieBanner />
      </body>
    </html>
  );
}
