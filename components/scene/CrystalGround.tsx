import crystals from "./crystals.json";
import { Rock, Shapes } from "./Shapes";

/** Crystals growing out of the ground, for the lower edge of a card. */
export default function CrystalGround() {
  return (
    <svg
      className="sc-ground"
      viewBox="0 330 1600 270"
      preserveAspectRatio="xMaxYMax slice"
    >
      <Shapes shapes={crystals.crystals} />
      <g className="sc-near">
        <Rock shades={crystals.ground} />
      </g>
    </svg>
  );
}
