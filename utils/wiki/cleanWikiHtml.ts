import DOMPurify from "dompurify";
import { WIKI_URL } from "./wikiPage";

// Parts of a wiki page that make no sense inside our modal
const UNWANTED = [
  "#toc",
  ".toc",
  ".mw-editsection",
  ".navbox",
  ".infobox-header",
  ".infobox-table-divider",
  ".infobox-table-node:has(.infobox-id)",
  "style",
  "script",
].join(",");

const toWikiUrl = (url: string): string => {
  try {
    return new URL(url, WIKI_URL).href;
  } catch {
    return "";
  }
};

/** Turns raw wiki HTML into safe markup for the modal. */
export const cleanWikiHtml = (html: string): string => {
  // DOMParser documents are inert: no scripts run and no images load here
  const doc = new DOMParser().parseFromString(html, "text/html");

  doc.querySelectorAll(UNWANTED).forEach((element) => element.remove());

  const replaceWithParagraph = (selector: string, className: string) =>
    doc.querySelectorAll(selector).forEach((element) => {
      const paragraph = doc.createElement("p");
      paragraph.className = className;
      paragraph.append(...Array.from(element.childNodes));
      element.replaceWith(paragraph);
    });
  replaceWithParagraph(".infobox-image", "wiki-hero");
  replaceWithParagraph(".infobox-text", "wiki-summary");

  // These are laid out by wiki CSS we don't have, so separate them with text
  doc.querySelectorAll(".item-stats .value").forEach((value) => value.after(" "));
  doc
    .querySelectorAll(".item-stats .entry + .entry")
    .forEach((entry) => entry.before(doc.createElement("br")));

  // Wiki addresses are relative to the wiki, not to our site
  doc.querySelectorAll("img").forEach((image) => {
    image.setAttribute("src", toWikiUrl(image.getAttribute("src") ?? ""));
    if (!image.hasAttribute("alt")) image.setAttribute("alt", "");
  });
  doc.querySelectorAll("a[href]").forEach((link) => {
    const href = link.getAttribute("href") ?? "";
    if (href.startsWith("#")) {
      link.removeAttribute("href");
      return;
    }
    link.setAttribute("href", toWikiUrl(href));
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  });

  // Runs last, so nothing above can reintroduce unsafe markup.
  // The allowlist is intentionally restrictive to prevent XSS from wiki HTML.
  return DOMPurify.sanitize(doc.body.innerHTML, {
    ALLOWED_TAGS: [
      "p", "br",
      "h1", "h2", "h3", "h4", "h5", "h6",
      "ul", "ol", "li",
      "table", "tbody", "thead", "tr", "td", "th",
      "img", "a", "b", "i", "em", "strong",
    ],
    ALLOWED_ATTR: [
      "href", "src", "alt", "title", "class", "rowspan", "colspan", "target", "rel",
    ],
  });
};
