import type { CSSProperties } from "react";
import Pic from "./Pic";

interface ArtProps {
  src: string;
  size: number;
  className?: string;
}

/**
 * Picture that comes alive when its card, link or tab is pointed at: it tilts,
 * and a light crosses it, cut to the shape of the picture. See motion.css.
 */
export default function Art({ src, size, className = "" }: ArtProps) {
  const style = { "--art": `url("${src}")`, width: size, height: size };
  return (
    <span className={`ic-art ${className}`} style={style as CSSProperties}>
      <Pic src={src} size={size} />
    </span>
  );
}
