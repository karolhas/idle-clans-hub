import Image from "next/image";
import type { ReactNode } from "react";
import { EMPTY_PICTURES } from "@/utils/pictures";

const PICTURE_WIDTH = 148;
const PICTURE_HEIGHT = 111;

interface EmptyStateProps {
  title: ReactNode;
  children?: ReactNode;
  /** Set for failures, so that screen readers say it at once. */
  isError?: boolean;
  /** Left out, it shows that there is nothing, or that the game does not answer. */
  picture?: keyof typeof EMPTY_PICTURES;
}

/** Says why there is nothing to show and what to do about it. */
export default function EmptyState({
  title,
  children,
  isError = false,
  picture = isError ? "offline" : "nothing",
}: EmptyStateProps) {
  return (
    <div role={isError ? "alert" : undefined} className="ic-empty">
      <Image
        src={EMPTY_PICTURES[picture]}
        alt=""
        width={PICTURE_WIDTH}
        height={PICTURE_HEIGHT}
      />
      <div>
        <p className="ic-h3">{title}</p>
        {children && <div className="ic-soft">{children}</div>}
      </div>
    </div>
  );
}
