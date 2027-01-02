import Pic from "./Pic";

interface ArtProps {
  src: string;
  size: number;
  className?: string;
}

/** Picture that wobbles when its card, link or tab is pointed at, see motion.css. */
export default function Art({ src, size, className = "" }: ArtProps) {
  return (
    <span
      className={`ic-art ${className}`}
      style={{ width: size, height: size }}
    >
      <Pic src={src} size={size} />
    </span>
  );
}
