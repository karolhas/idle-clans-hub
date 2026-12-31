import { getMemberActivity } from "@/utils/clan/clanActivity";
import type { ClanExperience } from "@/types/clan.types";

const members = [
    { memberName: "Idle", rank: 2 },
    { memberName: "bgo", memberDisplayName: "Mikeyyyz", rank: 0 },
];

const experience: ClanExperience = {
    periodHours: 168,
    totalExperience: 400,
    skillTotals: { Rigour: 300, Mining: 100 },
    playerContributions: [
        { username: "Left", totalExperience: 100, skills: { Mining: { experience: 100, level: 5 } } },
        {
            username: "bgo",
            totalExperience: 300,
            skills: {
                Mining: { experience: 0, level: 1 },
                Fishing: { experience: 50, level: 2 },
                Rigour: { experience: 250, level: 9 },
            },
        },
    ],
};

describe("getMemberActivity", () => {
    it("matches renamed members and puts idle ones last", () => {
        const activity = getMemberActivity(members, experience);

        expect(activity.map(({ displayName, xp, share }) => [displayName, xp, share])).toEqual([
            ["Mikeyyyz", 300, 0.75],
            ["Left", 100, 0.25],
            ["Idle", 0, 0],
        ]);
    });

    it("marks players who are no longer in the clan", () => {
        const left = getMemberActivity(members, experience).find((m) => !m.isMember);
        expect(left?.memberName).toBe("Left");
    });

    it("sorts skills by XP, skips empty ones and calls Rigour Attack", () => {
        const [first] = getMemberActivity(members, experience);
        expect(first.skills).toEqual([
            { name: "Attack", icon: "attack", xp: 250 },
            { name: "Fishing", icon: "fishing", xp: 50 },
        ]);
    });

    it("lists everyone as idle when the clan gained no XP", () => {
        expect(getMemberActivity(members, null).map(({ xp }) => xp)).toEqual([0, 0]);
    });
});
