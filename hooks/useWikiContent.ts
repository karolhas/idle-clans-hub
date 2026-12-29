import { useState, useEffect } from "react";
import { cleanWikiHtml } from "@/utils/wiki/cleanWikiHtml";
import { findWikiPage, WikiPage } from "@/utils/wiki/wikiPage";

interface WikiContent {
  html: string;
  title: string;
}

interface WikiError {
  message: string;
}

const toPageName = (itemName: string): string => {
  // Names with underscores are already formatted (like "Godlike_battleaxe")
  if (itemName.includes("_")) return itemName;

  const lowerCase = itemName.toLowerCase().replace(/ /g, "_");
  return lowerCase.charAt(0).toUpperCase() + lowerCase.slice(1);
};

const loadWikiPage = async (pageName: string): Promise<WikiPage | null> => {
  const response = await fetch(
    `/api/wiki?page=${encodeURIComponent(pageName)}`,
  ).catch(() => null);

  if (response?.ok) return response.json();
  if (response?.status === 404) return null;

  // The wiki sometimes blocks requests from our hosting, so ask it directly
  return findWikiPage(pageName, { fromBrowser: true });
};

export function useWikiContent(itemName: string) {
  const [content, setContent] = useState<WikiContent | null>(null);
  const [error, setError] = useState<WikiError | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!itemName) return;
    let isCurrent = true;

    const fetchWikiContent = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const page = await loadWikiPage(toPageName(itemName));
        if (!isCurrent) return;
        if (!page) throw new Error("Item not found in wiki");

        setContent({
          html: cleanWikiHtml(page.parse.text["*"]),
          title: page.parse.title,
        });
      } catch (err) {
        if (!isCurrent) return;
        console.error("Wiki content error:", err);
        setError({
          message:
            err instanceof Error
              ? err.message
              : "An error occurred while fetching wiki content",
        });
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    };

    fetchWikiContent();
    return () => {
      isCurrent = false;
    };
  }, [itemName]);

  return { content, error, isLoading };
}
