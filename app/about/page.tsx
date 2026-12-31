import type { Metadata } from "next";
import Link from "next/link";
import { FaGithub } from "react-icons/fa";
import { SiBuymeacoffee } from "react-icons/si";
import PageHeader from "@/components/ui/PageHeader";
import ToolLink from "@/components/ui/ToolLink";
import { NAV_GROUPS } from "@/utils/navigation";

export const metadata: Metadata = {
  title: "About Idle Clans Hub",
  description:
    "Learn about Idle Clans Hub — a free, community-built companion site for the Idle Clans browser game, offering player search, rankings, an XP calculator, market analytics, and guides.",
};

const PAGES = NAV_GROUPS.flatMap(({ pages }) => pages);

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About Idle Clans Hub">
        A free companion site for Idle Clans, built by a player for the
        community.
      </PageHeader>

      <article className="guide-content">
        <h2>What is Idle Clans Hub?</h2>
        <p>
          Idle Clans Hub is an independent, fan-made companion website for the
          game Idle Clans. It is not affiliated with or endorsed by the official
          Idle Clans development team. The site is built and maintained by a
          dedicated player who wanted to make the game more accessible and
          data-driven for the community.
        </p>
        <p>
          The goal is simple: provide the tools and information that make Idle
          Clans more enjoyable to play. Whether you want to look up another
          player&apos;s stats, find the most profitable item to craft right now,
          plan your path to the next level, or learn a new mechanic, Idle Clans
          Hub has a tool or guide for it.
        </p>
      </article>

      <section>
        <h2 className="ic-h2 mb-3">What you can do here</h2>
        <div className="ic-tools">
          {PAGES.map((page) => (
            <ToolLink key={page.href} {...page} />
          ))}
        </div>
      </section>

      <article className="guide-content">
        <h2>Who built this?</h2>
        <p>
          Idle Clans Hub is built and maintained by <strong>HSK</strong>, an
          Idle Clans player and self-taught software developer. For the past 4
          years, he has been obsessively teaching himself the art of software
          development. As a self-taught developer, he&apos;s built a foundation
          of resilience and proactive problem-solving skills that allows him to
          master new technologies quickly and independently.
        </p>
        <p>
          The project started as a personal tool for tracking skill progress and
          evolved into a full-featured community resource as other players found
          it useful. The site is open source: if you are a developer interested
          in contributing, fixing a bug, or suggesting a feature, the code is
          available on GitHub.
        </p>
      </article>
      <div className="flex flex-wrap gap-3">
        <a
          href="https://github.com/karolhas"
          target="_blank"
          rel="noopener noreferrer"
          className="ic-btn"
        >
          <FaGithub size={18} />
          View on GitHub
        </a>
        <a
          href="https://buymeacoffee.com/hskdev"
          target="_blank"
          rel="noopener noreferrer"
          className="ic-btn"
        >
          <SiBuymeacoffee size={18} className="text-rank-gold" />
          Buy me a coffee
        </a>
      </div>

      <article className="guide-content">
        <h2>Disclaimer</h2>
        <p>
          Idle Clans Hub is an unofficial fan site and is not affiliated with,
          endorsed by, or connected to the official Idle Clans game or its
          developer. All game data displayed on this site is sourced from the
          publicly available Idle Clans API.
        </p>
        <p>
          Have a question or found a bug?{" "}
          <Link href="/contact" className="ic-link">
            Contact us
          </Link>
          .
        </p>
      </article>
    </>
  );
}
