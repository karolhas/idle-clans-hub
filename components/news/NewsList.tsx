"use client";

import { TbExternalLink } from "react-icons/tb";
import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import { useGameNewsQuery } from "@/hooks/queries/useGameNewsQuery";
import type { GameNews } from "@/types/news.types";
import { getNewsSource, getNewsSummary } from "@/utils/news";

const formatDay = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function NewsList() {
  const { data: news, error } = useGameNewsQuery();

  if (error) return <EmptyState title={error.message} isError />;
  if (!news) return <Skeleton label="Loading game news" height={480} />;
  return (
    <ul>
      {news.map((entry) => (
        <NewsRow key={`${entry.publishedAt} ${entry.title}`} news={entry} />
      ))}
    </ul>
  );
}

function NewsRow({ news }: { news: GameNews }) {
  const summary = getNewsSummary(news.body);
  const source = getNewsSource(news);
  return (
    <li className="border-t border-line py-5">
      <p className="ic-small ic-muted">
        <time dateTime={news.publishedAt}>{formatDay(news.publishedAt)}</time>
      </p>
      <h2 className="ic-h2 mt-0.5">{news.title}</h2>
      {summary && <p className="ic-soft mt-1.5 max-w-[72ch]">{summary}</p>}
      {source && (
        <p className="mt-2">
          <a
            href={news.linkUrl!}
            target="_blank"
            rel="noopener noreferrer"
            className="ic-link inline-flex items-center gap-1.5"
          >
            Read on {source}
            <TbExternalLink size={16} />
          </a>
        </p>
      )}
    </li>
  );
}
