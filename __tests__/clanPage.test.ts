import type { ClanLog } from "@/types/clan.types";
import {
  getClanExperiences,
  getClanHouse,
  getClanRole,
} from "@/utils/clan/clanDetails";
import { groupLogsByDay, parseClanLog } from "@/utils/clan/clanLogs";

const parse = (message: string, memberUsername?: string) =>
  parseClanLog({ message, memberUsername } as ClanLog);

describe("clan details", () => {
  it("names the house and its XP bonus", () => {
    expect(getClanHouse(0)?.image).toBe("/gameimages/guild_house_1.png");
    expect(getClanHouse(5)).toMatchObject({ name: "Castle", boost: 30 });
    expect(getClanHouse(-1)).toBeNull();
    expect(getClanHouse(undefined)).toBeNull();
  });

  it("names the roles", () => {
    expect([2, 1, 0, 9].map(getClanRole)).toEqual([
      "Leader",
      "Deputy",
      "Member",
      "Member",
    ]);
  });

  it("uses the skill names that players have", () => {
    expect(getClanExperiences({ Rigour: 5, Magic: 7 })).toEqual({
      attack: 5,
      magic: 7,
    });
  });
});

describe("clan logs", () => {
  it.each([
    [
      "HSK has started a CombatBigLootDaily event with 2 participants.",
      { kind: "event", title: "Started a clan event: Combat big loot daily" },
    ],
    [
      "HSK received 3x Godly Page in their clan loot from the Mesines",
      { kind: "loot", title: "Received 3 Godly Page" },
    ],
    ["HSK added 5x Coal to the vault.", { kind: "vault" }],
    ["HSK joined the clan.", { kind: "member", title: "Joined the clan" }],
    ["HSK purchased the upgrade.", { kind: "settings" }],
    ["HSK did a dance.", { kind: "other", title: "Did a dance" }],
  ])("reads %s", (message, expected) => {
    expect(parse(message, "HSK")).toMatchObject({ member: "HSK", ...expected });
  });

  it("finds the name of a player whom the log does not belong to", () => {
    expect(parse("Hahns joined the clan", "HSK").member).toBe("Hahns");
  });

  it("groups by day and keeps the order", () => {
    const at = (timestamp: string) => ({ timestamp }) as ClanLog;
    const logs = [
      at("2026-12-31T12:30:00"),
      at("2026-12-31T12:00:00"),
      at("2026-12-30T12:00:00"),
    ];
    expect(groupLogsByDay(logs)).toEqual([
      { title: "31 December 2026", logs: logs.slice(0, 2) },
      { title: "30 December 2026", logs: logs.slice(2) },
    ]);
  });
});
