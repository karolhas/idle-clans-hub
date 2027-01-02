import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found | Idle Clans Hub",
};

export default function NotFound() {
  return (
    <section className="ic-lost">
      <Image
        src="/art/empty-lost.webp"
        alt=""
        width={320}
        height={240}
        loading="eager"
      />
      <h1 className="ic-h1">There is nothing on this path</h1>
      <p className="ic-lead">
        The page was moved, or there is a typo in the address. Look for a
        player, a clan or an item, or start again from the home page.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="ic-btn ic-btn-primary">
          Home page
        </Link>
        <Link href="/search" className="ic-btn">
          Search
        </Link>
      </div>
    </section>
  );
}
