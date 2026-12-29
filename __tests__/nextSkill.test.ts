import { getNextSkillPlan } from "@/components/next-skill/NextSkill";
import { XP_TABLE } from "@/utils/common/constants/xpTable";

describe("getNextSkillPlan", () => {
    it("recommends the skill closest to its next level for the next cape", () => {
        const plan = getNextSkillPlan({
            mining: XP_TABLE[80],
            fishing: XP_TABLE[81] - 1,
            magic: XP_TABLE[95],
        });

        expect(plan.nextCapeLevel).toBe(90);
        expect(plan.missing.map((s) => s.key)).toEqual(["fishing", "mining"]);
        expect(plan.skills.map((s) => s.key)).toEqual(["fishing", "mining", "magic"]);
        expect(plan.skills[0]).toMatchObject({ level: 80, toNext: 1 });
    });

    it("has nothing left to recommend when everything is maxed", () => {
        const plan = getNextSkillPlan({
            mining: XP_TABLE[120],
            magic: XP_TABLE[120] + 5,
        });

        expect(plan.nextCapeLevel).toBeNull();
        expect(plan.skills.map((s) => s.key)).toEqual(["magic", "mining"]);
        expect(plan.skills[0]).toMatchObject({ progress: 100, toNext: 0 });
    });
});
