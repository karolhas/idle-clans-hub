import { notFound } from "next/navigation";
import GuideCard from "@/components/guides/GuideCard";
import GuideCover from "@/components/guides/GuideCover";
import Art from "@/components/ui/Art";
import BackLink from "@/components/ui/BackLink";
import {
  guides,
  getGuideBySlug,
  getGuidesByCategory,
  CATEGORY_LABELS,
} from "@/utils/guides/guides-data";
import { getGuidePicture } from "@/utils/guides/guide-pictures";
import type { Metadata } from "next";

const PICTURE_SIZE = 56;

const formatDay = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  return {
    title: `${guide.title} | Idle Clans Hub Guides`,
    description: guide.description,
  };
}

export default async function GuideSlugPage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) notFound();

  const relatedGuides = getGuidesByCategory(guide.category)
    .filter((g) => g.slug !== guide.slug)
    .slice(0, 3);

  return (
    <>
      <header>
        <BackLink href="/guides">All guides</BackLink>
        <GuideCover category={guide.category} isFirst className="mt-4">
          <Art src={getGuidePicture(guide.slug)} size={PICTURE_SIZE} />
          <h1 className="ic-h1">{guide.title}</h1>
          <p className="ic-lead">{guide.description}</p>
          <p className="ic-small ic-muted">
            {CATEGORY_LABELS[guide.category]}, {guide.readingTimeMinutes} min
            read, updated {formatDay(guide.lastUpdated)}
          </p>
        </GuideCover>
      </header>

      <article
        className="guide-content"
        dangerouslySetInnerHTML={{ __html: guide.content }}
      />

      {relatedGuides.length > 0 && (
        <section>
          <h2 className="ic-h2 mb-4">
            More in {CATEGORY_LABELS[guide.category]}
          </h2>
          <ul className="ic-pgrid">
            {relatedGuides.map((related) => (
              <li key={related.slug}>
                <GuideCard guide={related} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
