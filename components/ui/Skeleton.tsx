import type { CSSProperties } from "react";

interface SkeletonProps {
  /** Named only once per group of skeletons. */
  label?: string;
  height: CSSProperties["height"];
  width?: CSSProperties["width"];
  className?: string;
}

/** Place of content that is still loading. */
export default function Skeleton({
  label,
  height,
  width = "100%",
  className = "",
}: SkeletonProps) {
  return (
    <div
      role={label ? "status" : undefined}
      aria-label={label}
      className={`ic-skel ${className}`}
      style={{ height, width }}
    />
  );
}
