import { countTopPlaces, formatCupTime, getCupGroups } from "@/utils/clan/clanCup";

const speed = (time: number) => ({ time, achievedAt: "2026-12-27T20:35:20Z" });

const standings = [
    { objective: "Agility", score: 25840024, rank: 15 },
    { objective: "Cooking", score: 105570863, rank: 1 },
    { objective: "BloodmoonMassacre", score: 76, rank: 12 },
    { objective: "ReckoningOfTheGodsCompletions", score: 1, rank: 10 },
    { objective: "ZeusKills", score: 300, rank: 38 },
    { objective: "ZeusSpeed", bestTime: speed(5105), rank: 3 },
];

describe("getCupGroups", () => {
    it("splits objectives into groups with the best places first", () => {
        const groups = getCupGroups(standings).map(({ id, results }) => [
            id,
            results.map(({ label, result, rank }) => `${rank} ${label} ${result}`),
        ]);

        expect(groups).toEqual([
            ["skills", ["1 Cooking 105,570,863 XP", "15 Agility 25,840,024 XP"]],
            [
                "kills",
                [
                    "10 Reckoning Of The Gods 1 completion",
                    "12 Bloodmoon Massacre 76 waves",
                    "38 Zeus 300 kills",
                ],
            ],
            ["speed", ["3 Zeus 5.10s"]],
        ]);
    });

    it("leaves out groups without results", () => {
        expect(getCupGroups([standings[0]]).map(({ id }) => id)).toEqual(["skills"]);
    });
});

describe("countTopPlaces", () => {
    it("counts places up to the 10th", () => {
        expect(countTopPlaces(standings)).toBe(3);
    });
});

describe("formatCupTime", () => {
    it.each([
        [8560, "8.56s"],
        [107080, "1:47.08"],
        [800048, "13:20.04"],
        [59999, "59.99s"],
        [3723450, "1:02:03.45"],
    ])("shows %i ms as %s", (time, text) => {
        expect(formatCupTime(time)).toBe(text);
    });
});
