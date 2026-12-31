import Link from "next/link";
import type { ReactNode } from "react";
import { getItemPath } from "@/utils/items/itemPages";

/** Links to the page of an item, or shows plain text when it has none. */
export default function ItemLink({
  itemId,
  children,
}: {
  itemId: number;
  children: ReactNode;
}) {
  const path = getItemPath(itemId);
  if (!path) return <>{children}</>;
  return (
    <Link
      href={path}
      // Lists show many items, and loading them all in advance is a waste
      prefetch={false}
      className="hover:text-emerald-300 hover:underline underline-offset-2"
    >
      {children}
    </Link>
  );
}
