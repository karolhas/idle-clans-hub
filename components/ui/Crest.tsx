interface CrestProps {
  name: string;
  size?: number;
}

const DEFAULT_SIZE = 32;
const LETTER_RATIO = 0.42;

/** First letter of a name, cut like a gemstone. */
export default function Crest({ name, size = DEFAULT_SIZE }: CrestProps) {
  return (
    <span
      aria-hidden="true"
      className="ic-crest"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * LETTER_RATIO),
      }}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
