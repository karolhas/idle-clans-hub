/** Facets of rock, sorted from dark to lit; CSS gives each of them its colour. */
export const Rock = ({ shades }: { shades: string[] }) => (
  <g className="sc-rock">
    {shades.map((facets, shade) => (
      <path key={shade} d={facets} />
    ))}
  </g>
);

/** Pairs of a colour and a shape, from the back to the front. */
export const Shapes = ({ shapes }: { shapes: string[][] }) => (
  <g>
    {shapes.map(([shade, shape], index) => (
      <path key={index} className={`sc-${shade}`} d={shape} />
    ))}
  </g>
);
