import {
    fetchPlayerProfile,
    fetchClanByName,
    fetchLeaderboard,
    fetchClanLeaderboardProfile,
    fetchClanLogs,
    fetchClanExperience,
    fetchClanCupStandings,
    fetchServerInfo,
} from "@/lib/api/apiService";

interface Answer {
    status?: number;
    body?: unknown;
}

const originalFetch = global.fetch;
const fetchMock = jest.fn();

/** Every request gets the answer chosen for its address. */
const answer = (choose: (url: string) => Answer) =>
    fetchMock.mockImplementation(async (url: string) => {
        const { status = 200, body = null } = choose(url);
        return { ok: status < 400, status, json: async () => body };
    });

const NOT_FOUND: Answer = { status: 404 };
const SERVER_ERROR: Answer = { status: 500 };

beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
});
afterAll(() => {
    global.fetch = originalFetch;
});

describe("fetchPlayerProfile", () => {
    it("returns player data on success", async () => {
        const player = { username: "TestPlayer", gameMode: "default" };
        answer(() => ({ body: player }));

        await expect(fetchPlayerProfile("Test Player")).resolves.toEqual(player);
        expect(fetchMock).toHaveBeenCalledWith(
            "https://query.idleclans.com/api/Player/profile/Test%20Player",
            expect.anything()
        );
    });

    it("tells apart a missing player, a rate limit and other failures", async () => {
        answer(() => NOT_FOUND);
        await expect(fetchPlayerProfile("Ghost")).rejects.toThrow("Player not found.");

        answer(() => ({ status: 429 }));
        await expect(fetchPlayerProfile("Busy")).rejects.toThrow("Too many requests.");

        answer(() => SERVER_ERROR);
        await expect(fetchPlayerProfile("Broken")).rejects.toThrow(
            "Failed to fetch player data. Please try again."
        );

        fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
        await expect(fetchPlayerProfile("Offline")).rejects.toThrow(
            "Failed to fetch player data. Please try again."
        );
    });

    it("gives up when the API is too slow", async () => {
        const timeout = jest
            .spyOn(AbortSignal, "timeout")
            .mockReturnValue(AbortSignal.abort());
        fetchMock.mockRejectedValue(new DOMException("", "TimeoutError"));

        await expect(fetchPlayerProfile("Slow")).rejects.toThrow(
            "Request timed out. Please try again."
        );
        expect(timeout).toHaveBeenCalledWith(5000);
        timeout.mockRestore();
    });
});

describe("fetchClanByName", () => {
    it("returns clan data on success", async () => {
        const clan = { guildName: "Warriors", memberlist: [] };
        answer(() => ({ body: clan }));

        await expect(fetchClanByName("Warriors")).resolves.toEqual(clan);
        expect(fetchMock.mock.calls[0][0]).toContain("/Clan/recruitment/Warriors");
    });

    it("throws 'Clan not found.' on 404", async () => {
        answer(() => NOT_FOUND);
        await expect(fetchClanByName("UnknownClan")).rejects.toThrow("Clan not found.");
    });
});

describe("fetchLeaderboard", () => {
    it("maps API response to LeaderboardEntry array", async () => {
        answer(() => ({
            body: [
                { username: "Player1", score: 9999 },
                { username: "Player2", score: 8888 },
            ],
        }));

        const result = await fetchLeaderboard("group_ironman", "player", "skills", "total_level", 101, 100);

        expect(result.entries).toHaveLength(2);
        expect(result.entries[0]).toMatchObject({ rank: 101, name: "Player1" });
        expect(result.entries[1]).toMatchObject({ rank: 102, name: "Player2" });
        const [path, query] = fetchMock.mock.calls[0][0].split("?");
        expect(path).toBe("/api/leaderboard");
        expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
            leaderboardName: "players:groupironman",
            name: "total_level",
            startCount: "101",
            maxCount: "200",
        });
    });

    it("returns empty entries on 404", async () => {
        answer(() => NOT_FOUND);
        await expect(
            fetchLeaderboard("default", "player", "skills", "total_level")
        ).resolves.toEqual({ entries: [], totalCount: 0 });
    });
});

describe("fetchClanLeaderboardProfile", () => {
    const profile = { fields: { zeus: { score: 1, rank: 2 } } };

    it("asks only for the default ranking when the clan is there", async () => {
        answer(() => ({ body: profile }));

        await expect(fetchClanLeaderboardProfile("BDP")).resolves.toEqual(profile);
        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("falls back to the ironman rankings", async () => {
        answer((url) => (url.includes("groupironman") ? { body: profile } : NOT_FOUND));
        await expect(fetchClanLeaderboardProfile("GCBT")).resolves.toEqual(profile);
    });

    it("returns null when no ranking has the clan", async () => {
        answer(() => NOT_FOUND);
        await expect(fetchClanLeaderboardProfile("Ghost")).resolves.toBeNull();
    });

    it("throws on other errors, so a failure is not remembered as unranked", async () => {
        answer(() => SERVER_ERROR);
        await expect(fetchClanLeaderboardProfile("BDP")).rejects.toThrow();
    });
});

describe("fetchClanLogs", () => {
    it("loads all logs of a member with one request", async () => {
        const logs = [{ timestamp: "2026-12-29T10:00:00Z", message: "hi" }];
        answer(() => ({ body: logs }));

        await expect(fetchClanLogs("My Clan", 500, "Some One")).resolves.toEqual(logs);
        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(fetchMock.mock.calls[0][0]).toMatch(
            /\/Clan\/logs\/clan\/My%20Clan\/Some%20One\?skip=0&limit=500$/
        );
    });

    it("returns no logs on 404", async () => {
        answer(() => NOT_FOUND);
        await expect(fetchClanLogs("Ghost", 500)).resolves.toEqual([]);
    });
});

describe("fetchClanExperience", () => {
    it("returns null when nobody gained XP", async () => {
        answer(() => NOT_FOUND);
        await expect(fetchClanExperience("Ghost", 168)).resolves.toBeNull();
    });

    it("throws on other errors, so a failure is not shown as no activity", async () => {
        answer(() => SERVER_ERROR);
        await expect(fetchClanExperience("BDP", 168)).rejects.toThrow();
    });
});

describe("fetchClanCupStandings", () => {
    const standings = [{ objective: "Mining", score: 1, rank: 2 }];

    it("finds an ironman clan after the default mode has no results", async () => {
        answer((url) => (url.includes("gameMode=ironman") ? { body: standings } : NOT_FOUND));

        await expect(fetchClanCupStandings("Stark", true)).resolves.toEqual(standings);
        expect(fetchMock.mock.calls[0][0]).toMatch(
            /\/ClanCup\/standings\/Stark\?gameMode=default&previousCup=true$/
        );
    });

    it("returns no standings when the clan is in no cup", async () => {
        answer(() => NOT_FOUND);
        await expect(fetchClanCupStandings("Ghost", false)).resolves.toEqual([]);
    });
});

describe("fetchServerInfo", () => {
    it("adds up the players of all servers", async () => {
        answer(() => ({ body: { allServers: [{ currentPlayers: 3 }, { currentPlayers: 4 }] } }));
        await expect(fetchServerInfo()).resolves.toBe(7);
    });
});
