// Refreshes items.json, pet-tasks.json, recipes.json, combat-gear.json,
// enemies.json and upgrades.json in utils/gamedata from the Idle Clans API and downloads icons that
// equippable and tradeable items are missing. Run: npm run update-game-data
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { shrinkIcon } from "./shrink-icons.mjs";

const API_URL = "https://query.idleclans.com/api";
const WIKI_API_URL = "https://idleclans.wiki/w/api.php";
const ITEMS_FILE = new URL("../utils/gamedata/items.json", import.meta.url);
const PET_TASKS_FILE = new URL("../utils/gamedata/pet-tasks.json", import.meta.url);
const RECIPES_FILE = new URL("../utils/gamedata/recipes.json", import.meta.url);
const COMBAT_GEAR_FILE = new URL("../utils/gamedata/combat-gear.json", import.meta.url);
const ENEMIES_FILE = new URL("../utils/gamedata/enemies.json", import.meta.url);
const UPGRADES_FILE = new URL("../utils/gamedata/upgrades.json", import.meta.url);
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
  sobek_upgrade_item: "Sobek's Talisman",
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

const RECIPE_NAME_OVERRIDES = {
  ...TASK_NAME_OVERRIDES,
  storage_name_foodstorage: "Food Storage",
  storage_name_seedstorage: "Seed Storage",
  storage_name_orestorage: "Ore Storage",
  storage_name_ammunitionstorage: "Ammunition Storage",
  storage_name_potionstorage: "Potion Storage",
  storage_name_keystorage: "Key Storage",
};
// Skills that have no task group of their own in the API
const COMBAT_SKILLS = { 1: "attack", 2: "strength", 3: "defence", 4: "archery", 5: "magic", 6: "health" };

const getTaskGroups = (gameData) =>
  Object.entries(gameData.Tasks).filter(([skill]) => skill !== "Combat");

/** Skill names by their number in the API. */
const getSkillNames = (gameData) => {
  const skillNames = new Map(Object.entries(COMBAT_SKILLS).map(([id, name]) => [Number(id), name]));
  getTaskGroups(gameData)
    // Item creation is split between skills that have their own group
    .filter(([skill]) => skill !== "ItemCreation")
    .forEach(([skill, [{ Items }]]) => skillNames.set(Items[0].Skill, skill.toLowerCase()));
  return skillNames;
};

/** Every skilling task that gives or uses an item, before any boosts. */
const getRecipes = (gameData, items) => {
  const names = new Map(items.map(({ id, name }) => [id, name]));
  const groups = getTaskGroups(gameData);
  const skillNames = getSkillNames(gameData);

  return groups.flatMap(([, categories]) =>
    categories
      .flatMap(({ Items }) => Items)
      .filter((raw) => !raw.Disabled && !raw.Hidden)
      .filter((raw) => raw.ItemReward >= 0 || raw.Costs?.length)
      .map((raw) => {
        const hasProduct = raw.ItemReward >= 0;
        const requirements = [
          { Skill: raw.Skill, Level: raw.LevelRequirement },
          ...raw.AdditionalLevelRequirements,
        ];
        return {
          skill: skillNames.get(raw.Skill),
          name:
            RECIPE_NAME_OVERRIDES[raw.Name] ??
            (hasProduct ? names.get(raw.ItemReward) : undefined) ??
            getName(raw.Name),
          levels: Object.fromEntries(
            requirements.map(({ Skill, Level }) => {
              if (!skillNames.has(Skill)) throw new Error(`Unknown skill ${Skill}`);
              return [skillNames.get(Skill), Level];
            }),
          ),
          seconds: raw.BaseTime / 1000,
          xp: raw.ExpReward,
          costs: (raw.Costs ?? []).map(({ Item, Amount }) => [Item, Amount]),
          ...(hasProduct && { product: [raw.ItemReward, raw.ItemAmount || 1] }),
        };
      }),
  );
};

const JEWELLERY_SLOTS = new Set([2, 8, 13, 16]); // rings, amulets, bracelets, earrings
const HAND_SLOT = 7;
const AMMUNITION_SLOT = 9;
const SKILL_BOOST_NAME = /^(common|rare)_|_(common|rare)$/;

// The API's own categories, which most items don't have
const API_CATEGORIES = {
  7: "food",
  8: "potions",
  10: "ores",
  12: "ores",
  13: "wood",
  14: "plants",
  15: "scrolls",
  17: "materials",
};
const CATEGORY_BY_RECIPE_SKILL = {
  smithing: "ores",
  carpentry: "wood",
  foraging: "plants",
  farming: "plants",
};

const isTradeable = (raw) =>
  !raw.CanNotBeTraded && !raw.Discontinued && !raw.Unobtainable;

/** The filter an item is under; labels are in utils/items/itemCategories.ts. */
const getCategory = (raw, recipes) => {
  if (raw.EquipmentSlot === HAND_SLOT) return raw.IsTool ? "tools" : "weapons";
  if (raw.EquipmentSlot === AMMUNITION_SLOT) return "weapons";
  if (JEWELLERY_SLOTS.has(raw.EquipmentSlot)) return "jewellery";
  if (raw.EquipmentSlot) return "armour";
  if (raw.IsGameShopToken) return "tokens";
  if (API_CATEGORIES[raw.Category]) return API_CATEGORIES[raw.Category];
  if (raw.HealthAppliedOnConsume > 0) return "food";
  if (SKILL_BOOST_NAME.test(raw.Name)) return "boosts";

  const madeBy = recipes.find(({ product }) => product?.[0] === raw.ItemId)?.skill;
  if (CATEGORY_BY_RECIPE_SKILL[madeBy]) return CATEGORY_BY_RECIPE_SKILL[madeBy];
  const isMaterial = recipes.some(({ costs }) =>
    costs.some(([id]) => id === raw.ItemId),
  );
  return isMaterial ? "materials" : "other";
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

// Keys in player profiles by the upgrade's number in the API
const UPGRADE_KEYS = {
  0: "housing",
  1: "keepItSpacious",
  2: "theLumberjack",
  3: "theFisherman",
  4: "autoEating",
  5: "autoLooting",
  6: "offlineProgress",
  8: "farmingTrickery",
  9: "powerForager",
  10: "smeltingMagic",
  11: "mostEfficientFisherman",
  12: "plankBargain",
  13: "ammo-saver",
  15: "monsterHunter",
  24: "teamwork",
  25: "bossSlayer",
  26: "toolbeltUpgrade",
  27: "lazyRaider",
  28: "ancientWisdom",
  29: "masterCrafter",
  34: "extraLoadouts",
  36: "kronosWho?",
  39: "keepItBurning",
  40: "betterSkinner",
  41: "betterFisherman",
  42: "betterLumberjack",
  43: "arrowCrafter",
  44: "delicateManufacturing",
  45: "responsibleDrinking",
  46: "lastNegotiation",
  47: "showUsTheMoney",
  48: "pickyEater",
  49: "prestigiousWoodworking",
  50: "gettingInSync",
  53: "upgrade_bounty_hunter",
  55: "upgrade_bloodmoon_preparation",
  56: "upgrade_bloodmoon_exterminator",
  57: "upgrade_bloodmoon_fisherman",
  58: "upgrade_bloodmoon_helmet_upgrade",
  59: "upgrade_skilling_ticket_boost",
  60: "upgrade_pet_here_fishy_fishy",
  61: "upgrade_pet_theyre_not_rocks_theyre_minerals",
  62: "upgrade_pet_whos_a_good_boy",
  63: "upgrade_pet_how_to_train_your_demon_pet",
  64: "upgrade_principles_of_combat",
  66: "upgrade_loadouts_combat",
  69: "theTaskmaster",
  70: "questingTactics",
};

/** The API has only the base price of this one; each slot costs more. */
const getInventorySlotCosts = async () => {
  const query = new URLSearchParams({
    action: "parse",
    page: "Keep it spacious",
    prop: "wikitext",
    format: "json",
  });
  const data = await fetchOk(`${WIKI_API_URL}?${query}`).then((r) => r.json());
  const rows = data.parse.wikitext["*"].matchAll(/!(?:''')?\d+(?:''')?\n\|([\d,]+)\n\|([\d,]+)/g);
  const toNumber = (text) => Number(text.replaceAll(",", ""));
  const costs = [];
  let sum = 0;
  for (const [, cost, runningTotal] of rows) {
    costs.push(toNumber(cost));
    sum += costs.at(-1);
    if (sum !== toNumber(runningTotal)) {
      throw new Error(`Keep it spacious: tier ${costs.length} does not add up`);
    }
  }
  if (costs.length === 0) throw new Error("Keep it spacious: no costs on the wiki");
  return costs;
};

/** Everything a player can still buy from the upgrade dealership. */
const getUpgrades = (gameData, slotCosts) => {
  const skillNames = getSkillNames(gameData);
  return gameData.Upgrades.Items.filter(
    (raw) => !raw.Discontinued && !raw.IsClanUpgrade,
  ).flatMap((raw) => {
    const key = UPGRADE_KEYS[raw.Type];
    if (!key) {
      console.warn(`Upgrade ${raw.Type} is new: add its key to UPGRADE_KEYS`);
      return [];
    }
    return {
      key,
      // Gold for each tier; 0 when only an item is needed
      costs: key === "keepItSpacious" ? slotCosts : (raw.Costs ?? [0]),
      ...(raw.TierUnlocks && { values: raw.TierUnlocks }),
      ...(raw.ItemCosts?.length && {
        items: raw.ItemCosts.map(({ Item }) => Item),
      }),
      ...(raw.SkillRequirements?.length && {
        skills: raw.SkillRequirements.map(({ Skill, Requirements }) => {
          if (!skillNames.has(Skill)) throw new Error(`Unknown skill ${Skill}`);
          return [skillNames.get(Skill), Requirements];
        }),
      }),
      ...(raw.DisabledForIronmen && { noIronman: true }),
    };
  });
};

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
      writeFileSync(
        new URL(`${key}.png`, ICONS_DIR),
        await shrinkIcon(Buffer.from(icon)),
      );
      console.log(`Icon added: ${key}.png`);
    }),
  );
  return keys.filter((key) => !urls.get(key));
};

const [gameData, metadata, slotCosts] = await Promise.all([
  fetchOk(`${API_URL}/Configuration/game-data`)
    .then((response) => response.text())
    .then(parseGameData),
  fetchOk(`${API_URL}/Items/metadata`).then((response) => response.json()),
  getInventorySlotCosts(),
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
      ...((raw.Discontinued || raw.Unobtainable) && { unavailable: true }),
      ...(ritualPower && { ritualPower }),
      ...(stats.some(Boolean) && { stats }),
    };
  })
  .sort((a, b) => a.id - b.id);

const recipes = getRecipes(gameData, items);
const itemsById = new Map(items.map((item) => [item.id, item]));
rawItems.filter(isTradeable).forEach((raw) => {
  itemsById.get(raw.ItemId).category = getCategory(raw, recipes);
});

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

writeFileSync(
  RECIPES_FILE,
  `[\n${recipes.map((recipe) => JSON.stringify(recipe)).join(",\n")}\n]\n`,
);
console.log(`Saved ${recipes.length} recipes`);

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

const upgrades = getUpgrades(gameData, slotCosts);
writeFileSync(
  UPGRADES_FILE,
  `[\n${upgrades.map((upgrade) => JSON.stringify(upgrade)).join(",\n")}\n]\n`,
);
console.log(`Saved ${upgrades.length} upgrades`);

// Enchanted jewellery shares its icon with the plain version
const missingIcons = rawItems
  .filter((raw) => raw.EquipmentSlot || isTradeable(raw))
  .filter(({ Name }) => !Name.endsWith("_enchanted"))
  .map(({ Name }) => Name)
  .filter((key) => !existsSync(new URL(`${key}.png`, ICONS_DIR)));

const TITLES_PER_REQUEST = 50; // limit of the wiki
const failed = [];
for (let i = 0; i < missingIcons.length; i += TITLES_PER_REQUEST) {
  failed.push(...(await downloadIcons(missingIcons.slice(i, i + TITLES_PER_REQUEST))));
}
if (failed.length > 0) {
  console.log(`No icon on the wiki for: ${failed.join(", ")}`);
}
