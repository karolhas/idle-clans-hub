import fs from "fs";
import path from "path";
import bosses from "@/utils/bosses/bosses.json";
import clanBosses from "@/utils/bosses/clan_bosses.json";
import raids from "@/utils/bosses/raids.json";
import { getBoss, getRaid } from "@/utils/bosses/bossData";
import { getDropImagePath, groupDrops } from "@/utils/bosses/drops";

const sources = [...bosses.bosses, ...clanBosses.clanBosses, ...raids.raids];

const hasImage = (image: string) =>
    fs.existsSync(path.join(process.cwd(), "public", image));

describe("boss and raid windows", () => {
    it("finds data by the name shown on the player page", () => {
        expect(getBoss("Skeleton Warrior")?.name).toBe("skeleton_warrior");
        expect(getRaid("Guardians Of The Citadel")?.name).toBe(
            "guardians_of_the_citadel"
        );
        expect(getBoss("Unknown")).toBeUndefined();
    });

    it.each(sources)("$name has all its images", ({ name, drops }) => {
        const images = [
            `/gameimages/${name}.png`,
            ...drops.map((drop) => getDropImagePath(drop.item)),
        ];
        expect(images.filter((image) => !hasImage(image))).toEqual([]);
    });

    it.each(sources)("$name shows or collapses every drop once", ({ name, drops }) => {
        const { shown, collapsed } = groupDrops(name, drops);
        expect(shown.length).toBeGreaterThan(0);
        expect([...shown, ...Object.values(collapsed).flat()]).toHaveLength(
            drops.length
        );
    });

    it("groups Reckoning of the Gods drops by their chance", () => {
        const { shown, collapsed } = groupDrops(
            "reckoning_of_the_gods",
            getRaid("reckoning_of_the_gods")!.drops
        );
        expect(shown.every((drop) => drop.chance === "0.05%")).toBe(true);
        expect(Object.keys(collapsed)).toEqual([
            "Rare Drops (0.2%-0.25%)",
            "Uncommon Drops (0.5%-2%)",
            "Common Drops (>2%)",
        ]);
    });
});
