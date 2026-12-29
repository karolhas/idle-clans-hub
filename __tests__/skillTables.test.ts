import { SKILL_TABLES } from "@/components/calculator/skillTables";
import type { SkillType } from "@/types/calculator.types";
import { SKILL_ITEMS_MAP } from "@/utils/gamedata/skill-items";

const getRow = (skill: SkillType, name: string) => {
    const item = SKILL_ITEMS_MAP[skill].find((i) => i.name === name)!;
    return Object.fromEntries(
        SKILL_TABLES[skill].columns.map(({ header, value }) => [header, value(item)])
    );
};

describe("calculator tables", () => {
    it.each(Object.keys(SKILL_TABLES) as SkillType[])(
        "%s has no broken values",
        (skill) => {
            const values = SKILL_ITEMS_MAP[skill].flatMap((item) =>
                SKILL_TABLES[skill].columns.map(({ value }) => String(value(item)))
            );
            expect(values.filter((v) => /undefined|NaN|^$/.test(v))).toEqual([]);
        }
    );

    it("lists smithing materials", () => {
        expect(getRow("smithing", "Bronze Bar").Materials).toBe("1 Ore, 1 Tin");
        expect(getRow("smithing", "Astronomical Bar").Materials).toBe(
            "1 Ore, 5000 Coal"
        );
    });

    it("shows what invocation tasks cost", () => {
        expect(getRow("invocation", "Abandoned Dig Site")).toMatchObject({
            "Relic Chance": "0.4%",
            Cost: "296 Gold",
        });
    });
});
