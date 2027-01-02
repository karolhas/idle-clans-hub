import scene from "./scene.json";

type Ridge = "far" | "mid" | "near";

const VIEW_BOX = "0 0 1600 600";

/** Facets of a row of mountains; CSS gives each of the shades its colour. */
const Rock = ({ ridge }: { ridge: Ridge }) => (
  <g className="sc-rock">
    {scene[ridge].map((facets, shade) => (
      <path key={shade} d={facets} />
    ))}
  </g>
);

const Camp = () => (
  <g>
    {scene.camp.map(([shade, shape], index) => (
      <path key={index} className={`sc-${shade}`} d={shape} />
    ))}
  </g>
);

const Crystal = () => (
  <div className="sc-gem">
    <svg viewBox="0 0 120 220">
      <path className="sc-gem-2" d="M60 0L14 58 42 74z" />
      <path className="sc-gem-5" d="M60 0L42 74 80 72z" />
      <path className="sc-gem-3" d="M60 0L80 72 106 56z" />
      <path className="sc-gem-3" d="M14 58L42 74 42 154 14 138z" />
      <path className="sc-gem-4" d="M42 74L80 72 80 152 42 154z" />
      <path className="sc-gem-1" d="M80 72L106 56 106 136 80 152z" />
      <path className="sc-gem-1" d="M14 138L42 154 60 220z" />
      <path className="sc-gem-2" d="M42 154L80 152 60 220z" />
      <path className="sc-gem-0" d="M80 152L106 136 60 220z" />
      <path className="sc-gem-5" d="M42 74L62 73 42 118z" />
      <path className="sc-gem-5" opacity=".5" d="M80 152L80 112 60 153z" />
      <path className="sc-gem-4" opacity=".7" d="M14 58L28 66 14 96z" />
    </svg>
    <i />
  </div>
);

const SHARDS = ["a", "b", "c", "d"];

const Shard = ({ name }: { name: string }) => (
  <svg className={`sc-shard sc-shard-${name}`} viewBox="0 0 40 60">
    <path className="sc-gem-4" d="M20 0L4 20 20 26z" />
    <path className="sc-gem-5" d="M20 0L20 26 36 18z" />
    <path className="sc-gem-2" d="M4 20L20 26 18 60z" />
    <path className="sc-gem-1" d="M20 26L36 18 18 60z" />
  </svg>
);

const Flame = ({ isSmall = false }: { isSmall?: boolean }) => (
  <svg
    className={`sc-flame ${isSmall ? "sc-flame-small" : ""}`}
    viewBox="0 0 30 42"
  >
    <path
      fill="#ff8a3c"
      d="M15 0C17 10 28 16 27 29A12 12 0 0 1 3 30C2 21 9 19 9 11C12 13 14 16 14 19C17 14 16 7 15 0z"
    />
    <path
      fill="#ffd28a"
      d="M16 18C17 23 22 25 21 32A7 7 0 0 1 8 32C8 27 12 26 13 22C14 23 15 24 15 26C17 24 16 21 16 18z"
    />
  </svg>
);

const Flag = ({ isFar = false }: { isFar?: boolean }) => (
  <svg className={`sc-flag ${isFar ? "sc-flag-far" : ""}`} viewBox="0 0 50 76">
    <path className="sc-gem-2" d="M0 0H50V76L25 60 0 76z" />
    <path
      className="sc-gem-1"
      opacity=".55"
      d="M0 0H8V71L0 76zM50 76L25 60V0H50z"
    />
    <path className="sc-gem-5" d="M25 18l9 5v10l-9 5-9-5V23z" />
  </svg>
);

/** A crystal over the camp of a clan, drawn in the colours of the theme. */
export default function HeroScene() {
  return (
    <div className="sc-picture">
      <i className="sc-stars" />
      <i className="sc-stars sc-stars-more" />
      <i className="sc-aurora" />
      <i className="sc-aurora sc-aurora-back" />
      <div className="sc-world">
        <div className="sc-layer sc-layer-far">
          <i className="sc-rays" />
          <svg className="sc-ridge sc-far" viewBox={VIEW_BOX}>
            <Rock ridge="far" />
          </svg>
        </div>
        <div className="sc-layer sc-layer-mid">
          <i className="sc-halo" />
          <svg className="sc-ridge sc-mid" viewBox={VIEW_BOX}>
            <Rock ridge="mid" />
          </svg>
          <i className="sc-mist" />
        </div>
        <div className="sc-layer sc-layer-gem">
          {SHARDS.map((name) => (
            <Shard key={name} name={name} />
          ))}
          <Crystal />
        </div>
        <div className="sc-layer sc-layer-near">
          <svg className="sc-ridge sc-near" viewBox={VIEW_BOX}>
            <Rock ridge="near" />
            <Camp />
          </svg>
          <i className="sc-fireglow" />
          <Flame />
          <Flame isSmall />
          <Flag />
          <Flag isFar />
          <i className="sc-sparks" />
        </div>
      </div>
    </div>
  );
}
