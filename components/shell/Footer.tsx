import Link from "next/link";
import { GITHUB_URL } from "@/lib/site";

const LINKS = [
  { href: "/about", title: "About" },
  { href: "/contact", title: "Contact" },
  { href: "/privacy", title: "Privacy" },
];

export default function Footer() {
  return (
    <footer className="ic-foot">
      {LINKS.map(({ href, title }) => (
        <Link key={href} href={href} prefetch={false}>
          {title}
        </Link>
      ))}
      <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
        Made by HSK
      </a>
      <p>Fan-made. Not affiliated with Idle Clans.</p>
    </footer>
  );
}
