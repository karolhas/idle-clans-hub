import Image from "next/image";

interface PicProps {
  src: string;
  size: number;
  /** Empty when the name is written next to the picture. */
  alt?: string;
  className?: string;
  onError?: () => void;
}

/** Game picture in a square of a fixed size. */
export default function Pic({
  src,
  size,
  alt = "",
  className,
  onError,
}: PicProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={className}
      onError={onError}
    />
  );
}
