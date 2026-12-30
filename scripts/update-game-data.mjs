// Refreshes utils/gamedata/items.json from the Idle Clans API and downloads
// icons that equippable items are missing. Run: npm run update-game-data
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const API_URL = "https://query.idleclans.com/api";
const WIKI_API_URL = "https://idleclans.wiki/w/api.php";
const ITEMS_FILE = new URL("../utils/gamedata/items.json", import.meta.url);
const ICONS_DIR = new URL("../public/gameimages/", import.meta.url);

// Order must match STAT_KEYS in utils/itemStats.ts
const STAT_FIELDS = [
  "StrengthBonus",
  "AccuracyBonus",
  "DefenceBonus",
  "ArcheryStrengthBonus",
  "ArcheryAccuracyBonus",
  "ArcheryDefenceBonus",
  "MagicStrengthBonus",
  "MagicAccuracyBonus",
  "MagicDefenceBonus",
];

// Items the API only knows by their internal key
const NAME_OVERRIDES = {
  belt_of_the_moon: "Lunar Belt",
  bloodmoon_bait_fishing: "Bloodmoon Bait Jar",
  bloodmoon_helmet_upgrade: "Bloodmoon Gem",
  eagleclaw_battle_axe: "Eagleclaw Battleaxe",
  otherworldly_battle_axe: "Otherworldly Battleaxe",
  pet_bloodmoon: "Lil' Eclipse",
  pet_invocation: "Lil' Archaeologist",
};
const COMBAT_PETS = { archer: "Archer", magic: "Wizard", melee: "Fighter" };
const POSSESSIVE =
  /\b(ashenmane|chimera|devil|exterminator|fury|griffin|medusa|naga|pharaoh|roc|silhenik|sobek|warrior)s\b/gi;
const LOWERCASE_WORDS = new Set(["a", "for", "of", "the", "to", "your"]);

const toTitleCase = (text) =>
  text
    .split(" ")
    .map((word, index) =>
      index > 0 && LOWERCASE_WORDS.has(word)
        ? word
        : word.replace(/[a-z]/i, (letter) => letter.toUpperCase()),
    )
    .join(" ");

const getName = (key, officialName) => {
  if (NAME_OVERRIDES[key]) return NAME_OVERRIDES[key];

  const pet = key.match(/^pet_(archer|magic|melee)_tier_(\d)$/);
  if (pet) return `Lil' ${COMBAT_PETS[pet[1]]} (Tier ${pet[2]})`;

  const cape = key.match(/^(\w+)_cape_tier_(\d)$/);
  if (cape) {
    const skill = cape[1] === "rigour" ? "attack" : cape[1];
    return `${toTitleCase(skill)} Cape (Tier ${cape[2]})`;
  }

  const scroll = key.match(/^(common|rare|exceptional)_scroll_of_(\w+)$/);
  if (scroll) {
    const skill = scroll[2] === "rigour" ? "attack" : scroll[2];
    return toTitleCase(`${scroll[1]} enchantment scroll (${skill})`);
  }

  // Without a translation the API returns the key itself
  const hasOfficialName = officialName && !officialName.includes("_");
  return toTitleCase(
    hasOfficialName
      ? officialName.replace("battle-axe", "battleaxe")
      : key.replace(/_/g, " ").replace(POSSESSIVE, "$1's"),
  );
};

/**
 * Ritual power for sacrificing one item, null when it can't be sacrificed.
 * Formula: https://idleclans.wiki/w/Invocation#Calculation
 */
const getRitualPower = (raw, curve) => {
  if (!raw.InvocationData?.CanBeSacrificed) return null;
  // Not in the game anymore, or never was
  if (raw.Discontinued || raw.Unobtainable) return null;

  const ratio = Math.max(1, raw.BaseValue) / curve.RitualPowerRefBaseValue;
  const scaled = ratio ** -curve.RitualPowerExponentK;
  const min = curve.RitualPowerMinMultiplier;
  const multiplier = Math.min(
    curve.RitualPowerMaxMultiplier,
    Math.max(min, min + (curve.RitualPowerRefMultiplier - min) * scaled),
  );
  return Math.floor(
    raw.BaseValue *
      multiplier *
      raw.InvocationData.SacrificialPowerModifier *
      curve.GlobalRitualPowerMultiplier *
      (raw.CanNotBeTraded ? curve.UntradeableItemMultiplier : 1),
  );
};

const fetchOk = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
};

// The endpoint returns MongoDB's shell format, which is not valid JSON
const parseGameData = (text) =>
  JSON.parse(text.replace(/\b(?:NumberLong|ObjectId|ISODate)\(([^)]*)\)/g, "$1"));

/** Returns the keys the wiki has no icon for. */
const downloadIcons = async (keys) => {
  if (keys.length === 0) return [];

  const query = new URLSearchParams({
    action: "query",
    format: "json",
    prop: "imageinfo",
    iiprop: "url",
    titles: keys.map((key) => `File:${key}.png`).join("|"),
  });
  const data = await fetchOk(`${WIKI_API_URL}?${query}`).then((r) => r.json());
  const urls = new Map(
    Object.values(data.query.pages).map(({ title, imageinfo }) => [
      title.slice("File:".length, -".png".length).toLowerCase().replace(/ /g, "_"),
      imageinfo?.[0].url,
    ]),
  );

  const available = keys.filter((key) => urls.get(key));
  await Promise.all(
    available.map(async (key) => {
      const icon = await fetchOk(urls.get(key)).then((r) => r.arrayBuffer());
      writeFileSync(new URL(`${key}.png`, ICONS_DIR), Buffer.from(icon));
      console.log(`Icon added: ${key}.png`);
    }),
  );
  return keys.filter((key) => !urls.get(key));
};

const [gameData, metadata] = await Promise.all([
  fetchOk(`${API_URL}/Configuration/game-data`)
    .then((response) => response.text())
    .then(parseGameData),
  fetchOk(`${API_URL}/Items/metadata`).then((response) => response.json()),
]);

const officialNames = new Map(metadata.map(({ id, name }) => [id, name]));
const rawItems = gameData.Items.Items;
if (rawItems.length < 1000) {
  throw new Error(`Only ${rawItems.length} items received, keeping the old file`);
}

const ritualCurve = gameData.SharedSettings.Settings.RitualPowerCurveSettings;
const items = rawItems
  .map((raw) => {
    const ritualPower = getRitualPower(raw, ritualCurve);
    const stats = STAT_FIELDS.map((field) => raw[field] ?? 0);
    return {
      id: raw.ItemId,
      key: raw.Name,
      name: getName(raw.Name, officialNames.get(raw.ItemId)),
      value: raw.BaseValue,
      ...(raw.CanNotBeSoldToGameShop && { notSellable: true }),
      ...(raw.CanNotBeTraded && { untradeable: true }),
      ...(ritualPower && { ritualPower }),
      ...(stats.some(Boolean) && { stats }),
    };
  })
  .sort((a, b) => a.id - b.id);

const previous = existsSync(ITEMS_FILE)
  ? new Map(JSON.parse(readFileSync(ITEMS_FILE, "utf8")).map((i) => [i.id, i]))
  : new Map();
const added = items.filter(({ id }) => !previous.has(id));
const changed = items.filter(
  (item) =>
    previous.has(item.id) &&
    JSON.stringify(previous.get(item.id)) !== JSON.stringify(item),
);

// One item per line keeps the diff of every update readable
writeFileSync(
  ITEMS_FILE,
  `[\n${items.map((item) => JSON.stringify(item)).join(",\n")}\n]\n`,
);
console.log(`Saved ${items.length} items: ${added.length} new, ${changed.length} changed`);
if (previous.size > 0) {
  [...added, ...changed].forEach(({ name }) => console.log(`  ${name}`));
}

// Enchanted jewellery shares its icon with the plain version
const missingIcons = rawItems
  .filter(({ EquipmentSlot, Name }) => EquipmentSlot && !Name.endsWith("_enchanted"))
  .map(({ Name }) => Name)
  .filter((key) => !existsSync(new URL(`${key}.png`, ICONS_DIR)))
  .slice(0, 50); // the wiki accepts 50 titles per request
const failed = await downloadIcons(missingIcons);
if (failed.length > 0) {
  console.log(`No icon on the wiki for: ${failed.join(", ")}`);
}
