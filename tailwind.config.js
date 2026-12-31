/** Colours live in app/styles/tokens.css, so every class follows the chosen theme. */
const TOKENS = [
  "bg",
  "nav",
  "surface",
  "surface-raised",
  "surface-sunken",
  "hover",
  "line",
  "line-strong",
  "ink",
  "ink-soft",
  "muted",
  "accent",
  "accent-hover",
  "on-accent",
  "accent-text",
  "accent-soft",
  "track",
  "focus",
  "gain",
  "loss",
  "event",
  "event-soft",
  "melee",
  "ranged",
  "magic",
  "rank-gold",
  "rank-gold-soft",
  "rank-silver",
  "rank-bronze",
  "scrim",
  "tier-green",
  "tier-green-soft",
  "tier-blue",
  "tier-blue-soft",
  "tier-purple",
  "tier-purple-soft",
  "tier-orange",
  "tier-orange-soft",
  "tier-red",
  "tier-red-soft",
];

const getColor =
  (token) =>
  ({ opacityValue }) =>
    opacityValue === undefined
      ? `var(--${token})`
      : `color-mix(in srgb, var(--${token}) ${opacityValue * 100}%, transparent)`;

module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  corePlugins: {
    // Without these, a colour has no opacity value unless a class asks for one
    backgroundOpacity: false,
    borderOpacity: false,
    divideOpacity: false,
    placeholderOpacity: false,
    ringOpacity: false,
    textOpacity: false,
  },
  theme: {
    // Only the theme's colours, so that a fixed colour cannot slip in
    colors: {
      transparent: "transparent",
      current: "currentColor",
      ...Object.fromEntries(TOKENS.map((token) => [token, getColor(token)])),
    },
    borderColor: { DEFAULT: "var(--line)" },
    borderRadius: {
      none: "0",
      sm: "var(--radius-sm)",
      DEFAULT: "var(--radius-sm)",
      md: "var(--radius-md)",
      lg: "var(--radius-lg)",
      full: "9999px",
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-text)"],
        display: ["var(--font-display)"],
      },
      fontWeight: {
        normal: "450",
        medium: "560",
        semibold: "640",
        bold: "700",
      },
    },
  },
  plugins: [],
};
