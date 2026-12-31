import { useQuery } from "@tanstack/react-query";
import { cleanWikiHtml } from "@/utils/wiki/cleanWikiHtml";
import { findWikiPage } from "@/utils/wiki/wikiPage";

interface WikiContent {
  html: string;
  title: string;
}

const toPageName = (itemName: string): string => {
  const lowerCase = itemName.toLowerCase().replace(/ /g, "_");
  return lowerCase.charAt(0).toUpperCase() + lowerCase.slice(1);
};

export function useWikiContent(itemName: string) {
  return useQuery<WikiContent, Error>({
    queryKey: ["wiki", itemName],
    // Asked from the browser, because the wiki blocks requests from our hosting
    queryFn: async () => {
      const page = await findWikiPage(toPageName(itemName));
      if (!page) throw new Error("Item not found in wiki");
      return {
        html: cleanWikiHtml(page.parse.text["*"]),
        title: page.parse.title,
      };
    },
    enabled: Boolean(itemName),
    staleTime: Infinity,
    retry: false,
  });
}
