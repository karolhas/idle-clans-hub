"use client";

import { usePathname } from "next/navigation";
import { getActivePage, getPage } from "@/utils/navigation";
import Art from "./Art";

const PICTURE_SIZE = 56;

/** Picture that the page has in the menu. Pages outside of the menu have none. */
export default function PagePicture() {
  const page = getPage(getActivePage(usePathname()));
  if (!page) return null;
  return (
    <span data-tint={page.tint} className="ic-pagepic">
      <Art src={page.picture} size={PICTURE_SIZE} />
    </span>
  );
}
