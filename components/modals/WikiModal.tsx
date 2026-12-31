"use client";

import EmptyState from "@/components/ui/EmptyState";
import Skeleton from "@/components/ui/Skeleton";
import Window from "@/components/ui/Window";
import { useWikiContent } from "@/hooks/useWikiContent";
import { getWikiPageUrl } from "@/utils/wiki/wikiPage";

const MAX_WIDTH = 820;

interface WikiModalProps {
  itemName: string;
  onClose: () => void;
}

/** Page of an item on the Idle Clans Wiki. */
export function WikiModal({ itemName, onClose }: WikiModalProps) {
  const { data: page, error, isLoading } = useWikiContent(itemName);

  return (
    <Window
      title={page?.title ?? itemName}
      subtitle="From the Idle Clans Wiki"
      onClose={onClose}
      maxWidth={MAX_WIDTH}
    >
      {isLoading && (
        <div className="ic-stack items-center">
          <Skeleton label="Loading the wiki page" height={128} width={128} />
          <Skeleton height={256} />
        </div>
      )}
      {error && (
        <EmptyState title="The wiki page did not load." isError>
          {error.message}. Close this window and try again later.
        </EmptyState>
      )}
      {page && (
        <>
          <div
            className="wiki-content"
            dangerouslySetInnerHTML={{ __html: page.html }}
          />
          <p className="mt-6">
            <a
              href={getWikiPageUrl(page.title)}
              target="_blank"
              rel="noopener noreferrer"
              className="ic-link"
            >
              Open this page on the wiki
            </a>
          </p>
        </>
      )}
    </Window>
  );
}
