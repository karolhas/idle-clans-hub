import type { Player } from "@/types/player.types";
import {
  getAchievements,
  getProfileTier,
  type Progress,
} from "@/utils/player/achievements";
import {
  getBossMilestones,
  getGoal,
  getRankTargets,
  isGoalReached,
} from "@/utils/player/goals";
import type { BossStats, SkillStats } from "@/utils/player/playerStats";
import {
  getKillTier,
  getNextKillTier,
  getRankTier,
  getSkillTier,
  getUpgradeTier,
  isGlowing,
  TRUE_MASTER_XP,
} from "@/utils/player/prestige";
import { getDailyGains } from "@/utils/player/xpGained";
import { getXpForLevel } from "@/utils/common/calculations/xpCalculations";
import { SKILL_ORDER } from "@/utils/skills/constants/skillOrder";

const createSkills = (
  level: number,
  xp = getXpForLevel(level),
  changes: Record<string, Partial<SkillStats>> = {}
) =>
  SKILL_ORDER.map(
    (name) => ({ name, level, xp, ...changes[name] }) as SkillStats
  );

const createBoss = (name: string, kills: number, rank?: number) =>
  ({ name, kills, rank }) as BossStats;

const createProgress = (progress: Partial<Progress>): Progress => ({
  skills: createSkills(50),
  bosses: [],
  ...progress,
});

const titlesOf = (progress: Partial<Progress>, player?: Partial<Player>) =>
  getAchievements(createProgress(progress), player as Player).map(
    ({ title }) => title
  );

describe("colours of prestige", () => {
  it("colours skills from level 90, and 500M XP above all levels", () => {
    expect([89, 90, 100, 110, 120].map((level) => getSkillTier(level, 1))).toEqual(
      ["white", "green", "blue", "purple", "orange"]
    );
    expect(getSkillTier(120, TRUE_MASTER_XP)).toBe("red");
  });

  it("colours boss kills", () => {
    expect([0, 1, 50, 100, 200, 500, 2499, 2500].map(getKillTier)).toEqual([
      "none",
      "white",
      "green",
      "blue",
      "purple",
      "orange",
      "orange",
      "red",
    ]);
  });

  it("counts kills to the next colour from the current one", () => {
    expect(getNextKillTier(150)).toEqual({
      tier: "purple",
      killsLeft: 50,
      progress: 50,
    });
    expect(getNextKillTier(2500)).toBeNull();
  });

  it("keeps upgrades with one tier green", () => {
    expect(getUpgradeTier(0, 5)).toBe("none");
    expect(getUpgradeTier(1, 1)).toBe("green");
    expect(getUpgradeTier(1, 10)).toBe("white");
    expect(getUpgradeTier(3, 4)).toBe("purple");
    expect(getUpgradeTier(4, 4)).toBe("red");
  });

  it("colours places in the rankings", () => {
    expect([1, 100, 101, 501, 1001, 5001].map(getRankTier)).toEqual([
      "gold",
      "gold",
      "purple",
      "blue",
      "green",
      "none",
    ]);
  });

  it("gives sparks only to the three highest colours", () => {
    expect((["red", "gold", "orange"] as const).every(isGlowing)).toBe(true);
    expect((["purple", "green", "none"] as const).some(isGlowing)).toBe(false);
  });
});

describe("achievements", () => {
  const maxed = createSkills(120, getXpForLevel(120), {
    attack: { xp: TRUE_MASTER_XP, rank: 3 },
  });

  it("lists the rarest first", () => {
    expect(
      titlesOf(
        { skills: maxed, bosses: [createBoss("Zeus", 9000, 1)], rank: 7 },
        { pvmStats: { ArcaneTowerHighestFloor: 50 } as Player["pvmStats"] }
      )
    ).toEqual([
      "#7 in the game",
      "True Master in 1 skill",
      "Every skill at 120",
      "Arcane Tower cleared",
      "#1 in Zeus",
    ]);
  });

  it("says that a clan's place is among clans", () => {
    expect(titlesOf({ rank: 3 })).toEqual(["#3 among clans"]);
  });

  it("leaves out common places", () => {
    expect(
      titlesOf({ rank: 101, bosses: [createBoss("Zeus", 10, 501)] })
    ).toEqual([]);
  });

  it("frames the profile in the colour of the best achievement", () => {
    expect(getProfileTier(createProgress({ skills: maxed, rank: 100 }))).toBe(
      "gold"
    );
    expect(getProfileTier(createProgress({ skills: maxed, rank: 101 }))).toBe(
      "red"
    );
    expect(getProfileTier(createProgress({ skills: createSkills(120) }))).toBe(
      "orange"
    );
    expect(getProfileTier(createProgress({}))).toBe("purple");
  });
});

describe("goals", () => {
  it("aims at the next cape", () => {
    const goal = getGoal(
      createSkills(105, getXpForLevel(105), {
        magic: { level: 95, xp: getXpForLevel(95) },
      })
    );
    expect(goal.level).toBe(100);
    expect(goal.left.map(({ name }) => name)).toEqual(["magic"]);
    expect(goal.xpLeft).toBe(getXpForLevel(100) - getXpForLevel(95));
  });

  it("aims at 500M XP once every skill is at 120", () => {
    const goal = getGoal(createSkills(120));
    expect(goal.level).toBeNull();
    expect(goal.skillXp).toBe(TRUE_MASTER_XP);
    expect(goal.left).toHaveLength(SKILL_ORDER.length);
  });

  it("knows when only places are left", () => {
    expect(isGoalReached(createSkills(120, TRUE_MASTER_XP))).toBe(true);
    expect(isGoalReached(createSkills(120))).toBe(false);
  });

  it("puts bosses closest to a new colour first", () => {
    const bosses = [
      createBoss("Zeus", 101),
      createBoss("Hades", 199),
      createBoss("Devil", 0),
      createBoss("Medusa", 5000),
    ];
    expect(getBossMilestones(bosses, 3).map(({ name }) => name)).toEqual([
      "Hades",
      "Zeus",
    ]);
  });

  it("skips places that cannot get better", () => {
    const skills = createSkills(50, 1000, {
      attack: { rank: 1 },
      magic: { rank: 9, xp: TRUE_MASTER_XP },
      health: { rank: 40 },
    });
    expect(getRankTargets(skills, 700, 3).map(({ stat }) => stat)).toEqual([
      "health",
      "total_level",
    ]);
  });
});

describe("XP per day", () => {
  it("covers seven days and fills quiet ones with 0", () => {
    const days = getDailyGains(
      [
        { timestamp: "2026-12-31T01:00:00Z", totalExperience: 5 },
        { timestamp: "2026-12-31T09:00:00Z", totalExperience: 7 },
        { timestamp: "2026-12-29T09:00:00Z", totalExperience: 3 },
        { timestamp: "2026-12-01T09:00:00Z", totalExperience: 99 },
      ] as Parameters<typeof getDailyGains>[0],
      Date.parse("2026-12-31T12:00:00Z")
    );
    expect(days.map(({ xp }) => xp)).toEqual([0, 0, 0, 0, 3, 0, 12]);
  });
});
