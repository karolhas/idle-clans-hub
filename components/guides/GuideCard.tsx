import Link from "next/link";
import Art from "@/components/ui/Art";
import { getGuidePicture } from "@/utils/guides/guide-pictures";
import type { Guide } from "@/utils/guides/guides-data";

const PICTURE_SIZE = 40;

export default function GuideCard({ guide }: { guide: Guide }) {
  return (
    <Link
      href={`/guides/${guide.slug}`}
      className="ic-panel ic-card flex h-full gap-4"
    >
      <Art src={getGuidePicture(guide.slug)} size={PICTURE_SIZE} />
      <span className="flex min-w-0 flex-col gap-2">
        <span className="ic-h3">{guide.title}</span>
        <span className="ic-small ic-soft">{guide.description}</span>
        <span className="ic-cap ic-muted mt-auto pt-2">
          {guide.readingTimeMinutes} min read
        </span>
      </span>
    </Link>
  );
}
