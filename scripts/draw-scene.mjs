// Draws the pictures of the home page as flat facets, like a cut gem: the camp
// under the crystal (scene.json) and the crystals that grow in the card with
// links (crystals.json), both in components/scene. The colours are in
// app/styles/scene.css. Run after changing a shape below: npm run draw-scene
import { writeFileSync } from "node:fs";

const FOLDER = new URL("../components/scene/", import.meta.url);

const WIDTH = 1600;
const HEIGHT = 600;
/** Facets of one layer come in this many shades, from dark to lit. */
const SHADES = 6;
/** The floating crystal lights the mountains. */
const CRYSTAL = { x: 1130, y: 215, z: 150 };

/** Peaks are [x, height above the foot, half of the width]. */
const LAYERS = [
  {
    name: "far",
    foot: 470,
    peaks: [
      [60, 190, 220],
      [290, 130, 170],
      [470, 215, 210],
      [700, 150, 190],
      [880, 250, 230],
      [1090, 150, 200],
      [1330, 290, 250],
      [1540, 210, 220],
    ],
    columns: 38,
    rows: 5,
    roughness: 32,
    reach: 820,
    seed: 11,
  },
  {
    name: "mid",
    foot: 540,
    peaks: [
      [-20, 150, 240],
      [210, 185, 230],
      [430, 90, 220],
      [640, 160, 210],
      [840, 70, 190],
      [1000, 95, 170],
      [1240, 60, 190],
      [1455, 230, 210],
      [1620, 170, 190],
    ],
    columns: 32,
    rows: 4,
    roughness: 34,
    reach: 640,
    seed: 31,
  },
  {
    name: "near",
    foot: 600,
    peaks: [
      [-40, 130, 380],
      [330, 60, 360],
      [690, 74, 300],
      [1000, 112, 300],
      [1130, 122, 300],
      [1260, 112, 300],
      [1440, 88, 300],
      [1640, 120, 260],
    ],
    columns: 27,
    rows: 3,
    roughness: 13,
    reach: 430,
    seed: 8,
  },
];

/** Ground in the card with links; low on the left, where its longest list is. */
const GROUND = {
  foot: 600,
  peaks: [
    [-60, 22, 300],
    [300, 24, 260],
    [610, 54, 300],
    [860, 30, 240],
    [1080, 44, 260],
    [1410, 74, 400],
    [1640, 62, 300],
  ],
  columns: 30,
  rows: 3,
  roughness: 14,
  reach: 520,
  light: { x: 1380, y: 400, z: 190 },
  seed: 23,
};
/** The ground hides their feet. */
const BIG_CRYSTALS = [
  { x: 566, y: 586, width: 24, height: 92, lean: -20 },
  { x: 642, y: 586, width: 24, height: 98, lean: 20 },
  { x: 602, y: 590, width: 36, height: 146, lean: -3 },
  { x: 624, y: 590, width: 20, height: 66, lean: 12 },
  { x: 1052, y: 592, width: 18, height: 72, lean: -12 },
  { x: 1078, y: 594, width: 26, height: 102, lean: 6 },
  { x: 1306, y: 580, width: 34, height: 128, lean: -32 },
  { x: 1472, y: 580, width: 38, height: 166, lean: 34 },
  { x: 1346, y: 580, width: 46, height: 200, lean: -17 },
  { x: 1400, y: 584, width: 60, height: 252, lean: 6 },
  { x: 1446, y: 584, width: 32, height: 118, lean: 20 },
  { x: 1366, y: 584, width: 28, height: 104, lean: -14 },
  { x: 1560, y: 590, width: 26, height: 116, lean: 16 },
];

/** The same seed always draws the same mountains (mulberry32). */
const createRandom = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
};

const subtract = (a, b) => a.map((value, i) => value - b[i]);
const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
const cross = ([ax, ay, az], [bx, by, bz]) => [
  ay * bz - az * by,
  az * bx - ax * bz,
  ax * by - ay * bx,
];
const scaleToOne = (vector) => {
  const length = Math.hypot(...vector) || 1;
  return vector.map((value) => value / length);
};

const getRidgeY = ({ foot, peaks }, x) => {
  const heights = peaks.map(([peakX, height, halfWidth]) => {
    const closeness = Math.max(0, 1 - Math.abs(x - peakX) / halfWidth);
    return height * closeness ** 1.15;
  });
  return foot - Math.max(...heights);
};

const createVertices = (layer, random) => {
  const { peaks, columns, rows, roughness } = layer;
  const step = WIDTH / (columns - 2);
  const shake = (size) => (random() - 0.5) * size;

  return Array.from({ length: columns + 1 }, (_, column) => {
    const plainX = (column - 1) * step;
    // A corner right on each peak keeps the summits sharp
    const peak = peaks.find(([x]) => Math.abs(x - plainX) <= step / 2);
    return Array.from({ length: rows + 1 }, (_, row) => {
      const depth = row / rows;
      const x = row === 0 && peak ? peak[0] : plainX + shake(step * 0.8);
      const ridgeY = getRidgeY(layer, x) + (peak ? 0 : shake(roughness * 0.5));
      const isEdge = row === 0 || row === rows;
      return [
        x,
        ridgeY + (HEIGHT - ridgeY) * depth ** 1.25 + (isEdge ? 0 : shake(roughness)),
        depth * 190 + shake(roughness * 2.4),
      ];
    });
  });
};

const getShade = (corners, { reach, light: lamp = CRYSTAL }, random) => {
  const [a, b, c] = corners;
  let normal = scaleToOne(cross(subtract(b, a), subtract(c, a)));
  if (normal[2] < 0) normal = normal.map((value) => -value);
  const center = a.map((_, i) => (a[i] + b[i] + c[i]) / 3);
  const toLight = subtract([lamp.x, lamp.y, lamp.z], center);
  const distance = Math.hypot(...toLight);
  const facing = Math.max(0, dot(normal, scaleToOne(toLight)));
  const fromAbove = Math.max(0, -normal[1]) * 0.16;
  const fade = 1 / (1 + (distance / reach) ** 2 * 2.2);
  const light = facing * fade * 1.25 + fromAbove + random() * 0.05;
  return Math.min(SHADES - 1, Math.floor(light * SHADES));
};

const drawLayer = (layer) => {
  const random = createRandom(layer.seed);
  const vertices = createVertices(layer, random);
  const shades = Array.from({ length: SHADES }, () => "");

  for (let column = 0; column < layer.columns; column += 1) {
    for (let row = 0; row < layer.rows; row += 1) {
      const topLeft = vertices[column][row];
      const topRight = vertices[column + 1][row];
      const bottomLeft = vertices[column][row + 1];
      const bottomRight = vertices[column + 1][row + 1];
      const triangles =
        random() > 0.5
          ? [
              [topLeft, topRight, bottomLeft],
              [topRight, bottomRight, bottomLeft],
            ]
          : [
              [topLeft, topRight, bottomRight],
              [topLeft, bottomRight, bottomLeft],
            ];
      triangles.forEach((corners) => {
        const points = corners.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`);
        shades[getShade(corners, layer, random)] += `M${points.join("L")}z`;
      });
    }
  }
  return shades;
};

const toPath = (points) =>
  `M${points.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join("L")}z`;

/** Stones around the crystal; x and y are the middle of the foot. */
const STONES_BEHIND = [
  { x: 1085, y: 476, width: 22, height: 50, lean: 2 },
  { x: 1176, y: 476, width: 22, height: 52, lean: -2 },
];
const STONES_IN_FRONT = [
  { x: 1040, y: 502, width: 30, height: 74, lean: 4 },
  { x: 1222, y: 502, width: 30, height: 78, lean: -5 },
];
const CRYSTALS = [
  { x: 868, y: 578, width: 20, height: 52, lean: -12 },
  { x: 890, y: 584, width: 24, height: 78, lean: 4 },
  { x: 912, y: 584, width: 16, height: 40, lean: 10 },
  { x: 1538, y: 592, width: 22, height: 62, lean: -10 },
  { x: 1564, y: 600, width: 30, height: 104, lean: 5 },
  { x: 1590, y: 600, width: 20, height: 66, lean: 14 },
];
const TENTS = [
  { x: 1398, y: 518, scale: 1 },
  { x: 1502, y: 536, scale: 0.72 },
];

const drawStone = ({ x, y, width, height, lean }) => {
  const left = x - width / 2;
  const right = x + width / 2;
  const top = [x + lean, y - height];
  const topLeft = [left + width * 0.12 + lean * 0.7, y - height * 0.82];
  const topRight = [right - width * 0.1 + lean * 0.8, y - height * 0.78];
  const edge = [x + width * 0.08 + lean * 0.5, y - height * 0.72];
  const edgeFoot = [x + width * 0.05, y + 5];
  const isLitFromLeft = x > CRYSTAL.x;
  return [
    [
      isLitFromLeft ? "stone-3" : "stone-1",
      toPath([[left, y], topLeft, edge, edgeFoot]),
    ],
    [
      isLitFromLeft ? "stone-1" : "stone-3",
      toPath([edgeFoot, edge, topRight, [right, y + 3]]),
    ],
    ["stone-4", toPath([topLeft, top, edge])],
    ["stone-2", toPath([top, topRight, edge])],
  ];
};

const drawRune = ({ x, y, height, lean }) => {
  const middle = [x + lean * 1.6, y - height * 0.52];
  const size = 7;
  return [
    "rune",
    toPath([
      [middle[0], middle[1] - size],
      [middle[0] + size * 0.6, middle[1]],
      [middle[0], middle[1] + size],
      [middle[0] - size * 0.6, middle[1]],
    ]),
  ];
};

const SLAB = [
  ["stone-2", [[1062, 486], [1096, 474], [1166, 474], [1200, 486], [1166, 499], [1094, 499]]],
  ["stone-1", [[1062, 486], [1094, 499], [1094, 509], [1062, 495]]],
  ["stone-0", [[1094, 499], [1166, 499], [1166, 509], [1094, 509]]],
  ["stone-1", [[1166, 499], [1200, 486], [1200, 495], [1166, 509]]],
  ["rune", [[1131, 479], [1153, 486], [1131, 494], [1109, 486]]],
].map(([shade, points]) => [shade, toPath(points)]);

const drawCrystal = ({ x, y, width, height, lean }) => {
  const left = x - width / 2;
  const right = x + width / 2;
  const top = [x + lean, y - height];
  const leftShoulder = [left + lean * 0.7, y - height * 0.68];
  const rightShoulder = [right + lean * 0.7, y - height * 0.64];
  const edge = [x + lean * 0.5 + width * 0.08, y - height * 0.6];
  const edgeFoot = [x + width * 0.06, y];
  return [
    ["gem-3", toPath([[left, y], leftShoulder, edge, edgeFoot])],
    ["gem-1", toPath([edgeFoot, edge, top, rightShoulder, [right, y]])],
    ["gem-5", toPath([leftShoulder, top, edge])],
  ];
};

/** The same shape with more facets, for crystals that are seen from near. */
const drawBigCrystal = ({ x, y, width, height, lean }) => {
  const at = (side, up) => [
    x + side * (width / 2) + lean * up,
    y - height * up,
  ];
  const [leftFoot, rightFoot, edgeFoot] = [at(-0.8, 0), at(0.8, 0), at(0.1, -0.02)];
  const [left, right, edge] = [at(-1, 0.66), at(1, 0.6), at(0.14, 0.56)];
  const top = at(-0.1, 1);
  return [
    ["gem-2", toPath([leftFoot, left, edge, edgeFoot])],
    ["gem-3", toPath([left, edge, at(-0.42, 0.14)])],
    ["gem-0", toPath([edgeFoot, edge, right, rightFoot])],
    ["gem-1", toPath([edge, right, at(0.5, 0.1)])],
    ["gem-5", toPath([left, top, edge])],
    ["gem-3", toPath([top, right, edge])],
  ];
};

const drawTent = ({ x, y, scale }) => {
  const at = (...points) =>
    toPath(points.map(([dx, dy]) => [x + dx * scale, y + dy * scale]));
  return [
    ["tent-1", at([0, -84], [50, -70], [92, 4], [34, 16])],
    ["tent-2", at([0, -84], [50, -70], [56, -60], [20, -30])],
    ["tent-3", at([0, -84], [-56, 10], [34, 16])],
    ["tent-light", at([-3, -58], [-27, 12], [14, 15])],
    ["tent-0", at([-3, -58], [14, 15], [22, 15.5])],
  ];
};

const FIREPLACE = [
  ["log", "M1296 522L1336 512M1298 512L1337 522"],
  ["stone-1", "M1288 522l7-6 8 2 2 6zM1332 524l5-7 8 1 3 7zM1306 527l6-5 9 0 5 5z"],
];
const FLAGPOLES = [
  ["pole", "M1453 392V508M1003 384V498"],
  ["gem-4", "M1453 382l5 7-5 7-5-7zM1003 375l4 6-4 6-4-6z"],
];

const scene = {
  ...Object.fromEntries(LAYERS.map((layer) => [layer.name, drawLayer(layer)])),
  camp: [
    ...STONES_BEHIND.flatMap(drawStone),
    ...SLAB,
    ...STONES_IN_FRONT.flatMap((stone) => [...drawStone(stone), drawRune(stone)]),
    ...CRYSTALS.flatMap(drawCrystal),
    ...TENTS.flatMap(drawTent),
    ...FIREPLACE,
    ...FLAGPOLES,
  ],
};
const crystals = {
  ground: drawLayer(GROUND),
  crystals: BIG_CRYSTALS.flatMap(drawBigCrystal),
};

Object.entries({ scene, crystals }).forEach(([name, shapes]) => {
  writeFileSync(new URL(`${name}.json`, FOLDER), `${JSON.stringify(shapes, null, 1)}\n`);
  console.log(`${name}: ${JSON.stringify(shapes).length} characters of shapes`);
});
