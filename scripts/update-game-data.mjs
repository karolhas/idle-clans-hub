// Refreshes items.json, pet-tasks.json, combat-gear.json and enemies.json in
// utils/gamedata from the Idle Clans API
// and downloads icons that equippable items are missing. Run: npm run update-game-data
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const API_URL = "https://query.idleclans.com/api";
const WIKI_API_URL = "https://idleclans.wiki/w/api.php";
const ITEMS_FILE = new URL("../utils/gamedata/items.json", import.meta.url);
const PET_TASKS_FILE = new URL("../utils/gamedata/pet-tasks.json", import.meta.url);
const COMBAT_GEAR_FILE = new URL("../utils/gamedata/combat-gear.json", import.meta.url);
const ENEMIES_FILE = new URL("../utils/gamedata/enemies.json", import.meta.url);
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

const TASK_NAME_OVERRIDES = {
  lost_temple: "The Lost Temple",
  ruined_citadel: "The Ruined Citadel",
  royal_necropolis: "The Royal Necropolis",
  sanctuary_of_kings: "Sanctuary of the Banished King",
  first_ascension: "The First Ascension",
  the_summit: "The Summit",
  turkey_society_treasury: "Turkey Treasury",
};
// The API does not say what the sites give: https://idleclans.wiki/w/Invocation
const RELICS = {
  abandoned_dig_site: ["marked_skull", 0.4],
  lost_temple: ["shaman_totem", 0.6],
  ruined_citadel: ["sealed_war_crest", 0.9],
  royal_necropolis: ["gilded_funerary_seal", 1.3],
  sanctuary_of_kings: ["silheniks_broken_crown", 2],
  first_ascension: ["shard_of_first_light", 3],
};
const MAGIC_SKILL_ID = 5;

/** Everything skilling pets can do, with times and XP before upgrades. */
const getPetTasks = (gameData, items) => {
  const names = new Map(items.map(({ id, name }) => [id, name]));
  const idsByKey = new Map(items.map(({ id, key }) => [key, id]));
  const goldId = idsByKey.get("gold");
  const slowdown = gameData.SharedSettings.Settings.PetTaskLengthModifier;

  const skills = Object.entries(gameData.Tasks)
    .filter(([skill]) => skill !== "Combat" && skill !== "ItemCreation")
    .map(([skill, groups]) => [
      skill.toLowerCase(),
      groups.flatMap(({ Items }) => Items),
    ]);
  const skillNames = new Map(skills.map(([skill, tasks]) => [tasks[0].Skill, skill]));
  skillNames.set(MAGIC_SKILL_ID, "magic");

  const getLoot = (raw) => {
    if (RELICS[raw.Name]) {
      const [key, chance] = RELICS[raw.Name];
      return [[idsByKey.get(key), 1, chance]];
    }
    if (raw.PlunderingLoot?.length) {
      return raw.PlunderingLoot.map(({ ItemId, ItemAmountMin, ItemAmountMax, Weight }) => [
        ItemId,
        // No amount means a single item
        (ItemAmountMin + ItemAmountMax) / 2 || 1,
        Number(Weight.toFixed(3)),
      ]);
    }
    return raw.ItemReward >= 0 ? [[raw.ItemReward, raw.ItemAmount, 100]] : [];
  };

  return skills.flatMap(([skill, tasks]) =>
    tasks
      .map((raw) => {
        // Enchanting has its own timed tasks for pets
        const time = raw.CustomPetTimeMs || raw.BaseTime * slowdown;
        if (!time || raw.Disabled || raw.Hidden) return null;

        const product = names.get(raw.ItemReward);
        // Pets make planks for free: https://idleclans.wiki/w/Lil'_carpenter
        const costs = (raw.Costs ?? []).filter(
          ({ Item }) => !(skill === "carpentry" && Item === goldId),
        );
        return {
          skill,
          key: raw.Name,
          name: TASK_NAME_OVERRIDES[raw.Name] ?? product ?? getName(raw.Name),
          level: raw.LevelRequirement,
          seconds: time / 1000,
          xp: raw.CustomPetExpReward || raw.ExpReward,
          costs: costs.map(({ Item, Amount }) => [Item, Amount]),
          loot: getLoot(raw),
          ...(skill === "plundering" && {
            baseSuccess: raw.BaseSuccessChancePercentage,
            successSkills: Object.fromEntries(
              raw.SkillAdvantages.map(({ Skill, LevelCap }) => {
                if (!skillNames.has(Skill)) throw new Error(`Unknown skill ${Skill}`);
                return [skillNames.get(Skill), LevelCap];
              }),
            ),
          }),
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.level - b.level),
  );
};

// Slot names as in player profiles
const SLOTS = {
  1: "boots",
  2: "jewellery",
  3: "gloves",
  4: "legs",
  5: "body",
  6: "leftHand",
  7: "rightHand",
  8: "amulet",
  9: "ammunition",
  10: "cape",
  11: "head",
  13: "bracelet",
  14: "belt",
  15: "pet",
  16: "earrings",
};
const ATTACK_STYLES = {
  1: "stab",
  2: "slash",
  3: "pound",
  4: "crush",
  5: "archery",
  6: "magic",
  9: "dragonfire",
};
// Has a bonus on assignments, but no stats
const EXTRA_GEAR = new Set(["exterminators_parrying_dagger"]);
// The white block of mass destruction (100 ms) would top every list
const MIN_ATTACK_INTERVAL = 1000;

/** Everything that changes a fight when worn. */
const getCombatGear = (rawItems) =>
  rawItems
    .filter(
      (raw) =>
        SLOTS[raw.EquipmentSlot] &&
        !raw.Discontinued &&
        !raw.Unobtainable &&
        !raw.Name.endsWith("_enchanted") &&
        !(raw.AttackInterval > 0 && raw.AttackInterval < MIN_ATTACK_INTERVAL) &&
        (raw.Style ||
          EXTRA_GEAR.has(raw.Name) ||
          STAT_FIELDS.some((field) => raw[field])),
    )
    .map((raw) => ({
      id: raw.ItemId,
      slot: SLOTS[raw.EquipmentSlot],
      ...(raw.Style && { style: ATTACK_STYLES[raw.Style] }),
      ...(raw.AttackInterval && { interval: raw.AttackInterval }),
      ...(raw.TwoHanded && { twoHanded: true }),
      ...(raw.UsableEnchantmentScroll && { scroll: raw.UsableEnchantmentScroll }),
      ...(raw.ExtraBoostAgainstWeakEnemiesPercentage && {
        weaknessBonus: raw.ExtraBoostAgainstWeakEnemiesPercentage,
      }),
      ...(raw.ExtraBoostPercentageAgainstQuestMonsters && {
        questBonus: raw.ExtraBoostPercentageAgainstQuestMonsters,
      }),
      ...(raw.WeaponMonsterWeakness?.DamageBoost && {
        enemyBonus: [
          raw.WeaponMonsterWeakness.DamageBoost,
          raw.WeaponMonsterWeakness.WeakMonsters,
        ],
      }),
    }))
    .sort((a, b) => a.id - b.id);

// Left out: rituals pick a random enemy, and turkeys are clan events
const SKIPPED_AREAS = new Set(["invocation", "misc"]);
// Changes its style and weakness, so it has no fixed numbers
const SKIPPED_ENEMIES = new Set(["kronos"]);

/** Attack level and bonus used for the hit chance, then for the damage. */
const getEnemyAttack = (raw, style) => {
  if (style === "archery") {
    return [
      [raw.EnemyArcheryLevel, raw.EnemyArcheryAccuracyBonus],
      [raw.EnemyArcheryLevel, raw.EnemyArcheryStrengthBonus],
    ];
  }
  if (style === "magic" || style === "dragonfire") {
    return [
      [raw.EnemyMagicLevel, raw.EnemyMagicAccuracyBonus],
      [raw.EnemyMagicLevel, raw.EnemyMagicStrengthBonus],
    ];
  }
  return [
    [raw.EnemyRigourLevel, raw.EnemyAccuracyBonus],
    [raw.EnemyStrengthLevel, raw.EnemyStrengthBonus],
  ];
};

const getEnemies = (gameData) => {
  const assignments = new Set(
    gameData.ExterminatingInfo.ExterminatingExperts.flatMap(({ Assignments }) =>
      Assignments.map(({ MonsterName }) => MonsterName),
    ),
  );
  const toAttack = (raw, style) => {
    const [accuracy, strength] = getEnemyAttack(raw, style);
    return { ...(style && { style }), accuracy, strength };
  };

  return gameData.Tasks.Combat.filter(({ CustomId }) => !SKIPPED_AREAS.has(CustomId))
    .sort((a, b) => a.SortOrder - b.SortOrder)
    .flatMap(({ CustomId, Items }) =>
      Items.filter((raw) => !raw.Disabled && !raw.Hidden && !SKIPPED_ENEMIES.has(raw.Name))
        .sort((a, b) => a.TaskId - b.TaskId)
        .map((raw) => ({
          id: raw.TaskId,
          key: raw.Name,
          name: getName(raw.Name),
          area: getName(CustomId),
          ...(raw.LevelRequirement && { exterminatingLevel: raw.LevelRequirement }),
          ...(assignments.has(raw.Name) && { assignable: true }),
          ...(raw.IsBoss && { boss: true }),
          ...(raw.ItemIdRequired && { keyItem: raw.ItemIdRequired }),
          health: raw.EnemyHealth,
          ...(ATTACK_STYLES[raw.AttackStyleWeakness] && {
            weakness: ATTACK_STYLES[raw.AttackStyleWeakness],
          }),
          interval: raw.EnemyAttackInterval,
          ...(raw.EnemyRespawnTime && { respawn: raw.EnemyRespawnTime }),
          attack: toAttack(raw, ATTACK_STYLES[raw.UsedAttackStyle]),
          ...(raw.SecondaryAttack?.Chance && {
            secondAttack: {
              chance: raw.SecondaryAttack.Chance,
              ...toAttack(raw, ATTACK_STYLES[raw.SecondaryAttack.AttackStyle]),
            },
          }),
          defenceLevel: raw.EnemyDefenceLevel,
          // Against melee, archery and magic
          defence: [
            raw.EnemyDefenceBonus,
            raw.EnemyArcheryDefenceBonus,
            raw.EnemyMagicDefenceBonus,
          ],
          loot: raw.Loot.map(({ ItemId, ItemAmountMin, ItemAmountMax, Weight }) => [
            ItemId,
            (ItemAmountMin + ItemAmountMax) / 2 || 1,
            Number(Weight.toFixed(4)),
          ]),
        })),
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

const petTasks = getPetTasks(gameData, items);
writeFileSync(
  PET_TASKS_FILE,
  `[\n${petTasks.map((task) => JSON.stringify(task)).join(",\n")}\n]\n`,
);
console.log(`Saved ${petTasks.length} pet tasks`);

const combatGear = getCombatGear(rawItems);
writeFileSync(
  COMBAT_GEAR_FILE,
  `[\n${combatGear.map((gear) => JSON.stringify(gear)).join(",\n")}\n]\n`,
);
const enemies = getEnemies(gameData);
writeFileSync(
  ENEMIES_FILE,
  `[\n${enemies.map((enemy) => JSON.stringify(enemy)).join(",\n")}\n]\n`,
);
console.log(`Saved ${combatGear.length} combat items and ${enemies.length} enemies`);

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
