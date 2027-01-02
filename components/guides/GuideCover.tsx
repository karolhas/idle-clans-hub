import Image from "next/image";
import type { ReactNode } from "react";
import { GUIDE_COVERS } from "@/utils/guides/guide-pictures";
import type { GuideCategory } from "@/utils/guides/guides-data";

interface GuideCoverProps {
  category: GuideCategory;
  /** The first thing on the page, so its picture is loaded at once. */
  isFirst?: boolean;
  className?: string;
  children: ReactNode;
}

/** Title over the scene of a guide category. */
export default function GuideCover({
  category,
  isFirst = false,
  className = "",
  children,
}: GuideCoverProps) {
  return (
    <div className={`ic-vista ${className}`}>
      <Image
        src={GUIDE_COVERS[category]}
        alt=""
        width={1200}
        height={480}
        loading={isFirst ? "eager" : "lazy"}
      />
      <div>{children}</div>
    </div>
  );
}
