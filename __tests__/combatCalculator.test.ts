import type { CombatSetup, Loadout } from "@/types/combat.types";
import type { Player } from "@/types/player.types";
import {
  COMBAT_SKILLS,
  ENEMIES,
  getCombatResult,
  getCombatUpgrades,
  getLevelsFromPlayer,
  getLoadoutFromPlayer,
} from "@/utils/calculator/combatCalculator";
import { COMBAT_GEAR, getFullEnchantments } from "@/utils/calculator/combatGear";
import { getAllItems } from "@/utils/gamedata/items";
import { getGamePrice } from "@/utils/calculator/petCalculator";

const itemId = (key: string) => getAllItems().find((i) => i.key === key)!.id;
const slotOf = (id: number) => COMBAT_GEAR.find((gear) => gear.id === id)!.slot;
const wear = (...ids: number[]): Loadout =>
  Object.fromEntries(ids.map((id) => [slotOf(id), id]));
const enemy = (key: string) => ENEMIES.find((e) => e.key === key)!;

const setup = (changes: Partial<CombatSetup> = {}): CombatSetup => ({
  levels: Object.fromEntries(
    COMBAT_SKILLS.map((skill) => [skill, 100])
  ) as CombatSetup["levels"],
  loadout: {},
  enchantments: {},
  upgrades: getCombatUpgrades(undefined, undefined),
  potions: {
    swiftness: false,
    resurrection: false,
    greatSight: false,
    darkMagic: false,
    purePower: false,
    ancientKnowledge: false,
  },
  goal: "none",
  dailyBoost: false,
  ...changes,
});
const fight = (key: string, changes?: Partial<CombatSetup>) =>
  getCombatResult(setup(changes), enemy(key), getGamePrice);

/**
 * Results of https://idleclans.wiki/w/Combat/Calculator for random setups:
 * levels (health, attack, strength, archery, magic, defence, exterminating,
 * agility) | items | all enchantments | monster hunter, bounty hunter, power of
 * the moon, principles, get up, bullseye, royal extermination | swiftness,
 * resurrection, great sight, dark magic, pure power, ancient knowledge | goal |
 * enemy | max hit | min hit | hit chance | interval | kills per hour | enemy's
 * max hit | enemy's hit chance
 */
const WIKI_RESULTS = `
72 64 110 94 74 84 59 88|986 662 924 673 83 743 375 901 614 883 758 377|1|1 1 1 1 0 1 11|1 0 1 0 1 0|quest|23|23|2|0.53616162|3600|92.94931|17|0.23843116
90 34 85 59 22 21 49 96|835 664 258 677 193 266 483 95 626 572 70|0|1 1 0 1 0 0 17|0 0 1 1 0 0|clanQuest|1|27|2|0.96842105|3800|507.39916|1|0.01730068
39 53 54 86 37 39 118 104|385 619 1031 583 565 792 375 486 925 627 883 777 377|1|1 1 1 1 0 1 6|0 0 0 0 1 0|assignment|29|34|2|0.31428571|3600|13.63083|24|0.52724033
108 106 96 63 80 104 70 28|385 623 243 903 799 68 264 473 667 988 774 74|0|1 0 0 1 1 1 5|0 1 0 1 1 1|quest|2|92|3|0.98469388|4750|595.98225|1|0.00479895
115 45 116 119 85 47 72 120|835 623 242 259 96 223 72 260 476 57 376 752 377|1|0 0 1 1 1 1 17|0 1 1 1 1 1|clanQuest|55|70|3|0.20960000|4750|12.79603|36|0.63510575
108 93 32 86 115 47 109 120|237 660 239 812 55 903 215 266 459 989 784|0|0 0 0 1 0 1 16|1 0 0 0 1 1|none|22|30|2|0.91279070|3150|215.18985|12|0.16638200
57 102 34 102 64 56 109 24|678 67 251 52 213 68 998 499 841 625 570 789|0|0 1 1 1 1 0 2|1 0 0 0 0 0|quest|5|27|2|0.97395833|3150|539.98937|3|0.03616014
60 57 83 115 120 41 57 71|986 620 256 81 576 72 1029 457 616 628 572 788|0|1 0 1 1 0 0 6|1 1 1 1 1 0|none|25|28|2|0.62745885|3020|133.92414|19|0.50693069
119 37 37 29 114 120 90 56|234 618 833 280 96 224 72 989 572 764 377|0|0 0 0 1 0 1 11|0 1 0 0 1 0|assignment|53|48|3|0.65833333|4750|39.62203|31|0.22277228
`
  .trim()
  .split("\n");

describe("getCombatResult", () => {
  it.each(WIKI_RESULTS)("matches the wiki calculator: %s", (line) => {
    const [levels, items, enchanted, upgrades, potions, goal, ...expected] =
      line.split("|");
    const toNumbers = (text: string) => text.split(" ").map(Number);
    const [health, attack, strength, archery, magic, defence, exterminating, agility] =
      toNumbers(levels);
    const owned = toNumbers(upgrades);
    const active = toNumbers(potions).map(Boolean);
    const loadout = wear(...toNumbers(items));
    const [id, maxHit, minHit, hitChance, interval, kills, enemyMaxHit, enemyHitChance] =
      expected.map(Number);

    const result = getCombatResult(
      setup({
        levels: {
          health,
          attack,
          strength,
          archery,
          magic,
          defence,
          exterminating,
          agility,
        },
        loadout,
        enchantments: enchanted === "1" ? getFullEnchantments(loadout) : {},
        upgrades: {
          monsterHunter: owned[0] > 0,
          bountyHunter: owned[1] > 0,
          powerOfTheMoon: owned[2] > 0,
          principlesOfCombat: owned[3] > 0,
          getUp: owned[4] > 0,
          bullseye: owned[5] > 0,
          royalExtermination: owned[6],
          bloodmoonExterminator: false,
        },
        potions: {
          swiftness: active[0],
          resurrection: active[1],
          greatSight: active[2],
          darkMagic: active[3],
          purePower: active[4],
          ancientKnowledge: active[5],
        },
        goal: goal as CombatSetup["goal"],
      }),
      ENEMIES.find((e) => e.id === id)!,
      getGamePrice
    );

    expect(result.maxHit).toBe(maxHit);
    expect(result.minHit).toBe(minHit);
    expect(result.hitChance).toBeCloseTo(hitChance, 6);
    expect(result.attackInterval).toBe(interval);
    expect(result.killsPerHour).toBeCloseTo(kills, 2);
    expect(result.enemyMaxHit).toBe(enemyMaxHit);
    expect(result.enemyHitChance).toBeCloseTo(enemyHitChance, 6);
  });

  it("gives 4 combat XP and 1 health XP per damage", () => {
    const { killsPerHour, xpPerHour, healthXpPerHour } = fight("wolf");
    expect(xpPerHour).toBeCloseTo(killsPerHour * 8 * 4);
    expect(healthXpPerHour).toBeCloseTo(killsPerHour * 8);
    expect(fight("wolf", { dailyBoost: true }).xpPerHour).toBeCloseTo(
      xpPerHour * 1.3
    );
  });

  it("gives exterminating XP only for assignments", () => {
    expect(fight("wolf").exterminatingXpPerHour).toBe(0);
    const result = fight("wolf", { goal: "assignment" });
    expect(result.exterminatingXpPerHour).toBeCloseTo(result.killsPerHour * 4);
  });

  it("takes the key of every boss fight off the gold", () => {
    const loadout = wear(itemId("scorched_halberd"));
    const { goldPerHour, lootPerHour, killsPerHour } = fight("griffin", {
      loadout,
    });
    const loot = lootPerHour.reduce((sum, { value }) => sum + value, 0);
    expect(loot - goldPerHour).toBeCloseTo(
      killsPerHour * getGamePrice(itemId("griffin_key"))
    );
  });

  it("takes the damage of a simulated fight", () => {
    // From 200 000 simulated fights, unlike the wiki, whose enemies live longer
    // than they should when the player misses
    const result = fight("minotaur", {
      loadout: wear(itemId("normal_longsword")),
    });
    const simulatedPerKill = 8535;
    expect(
      result.damageTakenPerHour / result.killsPerHour / simulatedPerKill
    ).toBeCloseTo(1, 2);
  });

  it("warns about enemies that can kill in one hit", () => {
    const levels = { ...setup().levels, health: 20 };
    expect(fight("black_dragon", { levels }).deadly).toBe(true);
    expect(fight("black_dragon").deadly).toBe(false);
  });

  it("handles every enemy with starting levels and no gear", () => {
    const levels = getLevelsFromPlayer(undefined);
    ENEMIES.forEach((e) => {
      const result = getCombatResult(setup({ levels }), e, getGamePrice);
      expect(Number.isFinite(result.xpPerHour)).toBe(true);
      expect(result.damageTakenPerHour).toBeGreaterThanOrEqual(0);
    });
  });
});

describe("reading a profile", () => {
  it("replaces enchanted jewellery and leaves out empty slots", () => {
    const player = {
      equipment: {
        amulet: itemId("diamond_amulet_enchanted"),
        gloves: 0,
        rightHand: -1,
        cape: itemId("completionist_cape_tier_4"),
      },
    } as unknown as Player;
    expect(getLoadoutFromPlayer(player)).toEqual({
      amulet: itemId("diamond_amulet"),
      cape: itemId("completionist_cape_tier_4"),
    });
  });

  it("keeps worn skilling items, which change nothing in a fight", () => {
    const player = {
      equipment: { head: 676, gloves: 997 },
    } as unknown as Player;
    const loadout = getLoadoutFromPlayer(player);
    expect(loadout).toEqual({ head: 676, gloves: 997 });

    const fight = (worn: Loadout) =>
      getCombatResult(setup({ loadout: worn }), ENEMIES[0], getGamePrice);
    expect(fight(loadout)).toEqual(fight({}));
  });

  it("reads player and clan upgrades", () => {
    const player = {
      upgrades: { monsterHunter: 1, upgrade_bounty_hunter: 0 },
    } as unknown as Player;
    expect(
      getCombatUpgrades(player, {
        serializedUpgrades: "[16,22]",
        repeatableUpgradeCounts: { clan_upgrade_royal_extermination: 7 },
      })
    ).toMatchObject({
      monsterHunter: true,
      bountyHunter: false,
      getUp: true,
      bullseye: true,
      royalExtermination: 7,
    });
  });

  it("adds up the scrolls of every piece of jewellery", () => {
    const loadout = wear(
      itemId("diamond_amulet"),
      itemId("gold_ring"),
      itemId("silver_earrings")
    );
    expect(getFullEnchantments(loadout).attack).toBe(9.5);
  });
});
