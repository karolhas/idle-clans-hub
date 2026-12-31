import Link from "next/link";
import type { Guide } from "@/utils/guides/guides-data";

export default function GuideCard({ guide }: { guide: Guide }) {
  return (
    <Link
      href={`/guides/${guide.slug}`}
      className="ic-panel flex h-full flex-col gap-2 hover:bg-surface-raised"
    >
      <span className="ic-h3">{guide.title}</span>
      <span className="ic-small ic-soft">{guide.description}</span>
      <span className="ic-cap ic-muted mt-auto pt-2">
        {guide.readingTimeMinutes} min read
      </span>
    </Link>
  );
}
