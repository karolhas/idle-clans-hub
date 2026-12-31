import axios, { type AxiosError } from "axios";
import {
    fetchPlayerProfile,
    fetchClanByName,
    fetchLeaderboard,
    fetchClanLeaderboardProfile,
    fetchClanLogs,
    fetchClanExperience,
    fetchClanCupStandings,
} from "@/lib/api/apiService";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

function mockIsAxiosError(): void {
    const ax = mockedAxios as { isAxiosError: (payload: unknown) => payload is AxiosError };
    ax.isAxiosError = jest.fn(() => true) as unknown as (
        payload: unknown
    ) => payload is AxiosError;
}

describe("fetchPlayerProfile", () => {
    afterEach(() => jest.clearAllMocks());

    it("returns player data on success", async () => {
        const player = { username: "TestPlayer", gameMode: "default" };
        mockedAxios.get.mockResolvedValueOnce({ data: player });

        const result = await fetchPlayerProfile("TestPlayer");

        expect(result).toEqual(player);
        expect(mockedAxios.get).toHaveBeenCalledWith(
            expect.stringContaining("/Player/profile/TestPlayer"),
            expect.objectContaining({ timeout: expect.any(Number) })
        );
    });

    it("throws 'Player not found.' on 404", async () => {
        mockIsAxiosError();
        mockedAxios.get.mockRejectedValueOnce({
            isAxiosError: true,
            response: { status: 404 },
        });

        await expect(fetchPlayerProfile("Ghost")).rejects.toThrow("Player not found.");
    });

    it("throws timeout error on ECONNABORTED", async () => {
        mockIsAxiosError();
        mockedAxios.get.mockRejectedValueOnce({
            isAxiosError: true,
            code: "ECONNABORTED",
        });

        await expect(fetchPlayerProfile("Slow")).rejects.toThrow(
            "Request timed out. Please try again."
        );
    });
});

describe("fetchClanByName", () => {
    afterEach(() => jest.clearAllMocks());

    it("returns clan data on success", async () => {
        const clan = { guildName: "Warriors", memberlist: [] };
        mockedAxios.get.mockResolvedValueOnce({ data: clan });

        const result = await fetchClanByName("Warriors");

        expect(result).toEqual(clan);
        expect(mockedAxios.get).toHaveBeenCalledWith(
            expect.stringContaining("/Clan/recruitment/Warriors"),
            expect.any(Object)
        );
    });

    it("throws 'Clan not found.' on 404", async () => {
        mockIsAxiosError();
        mockedAxios.get.mockRejectedValueOnce({
            isAxiosError: true,
            response: { status: 404 },
        });

        await expect(fetchClanByName("UnknownClan")).rejects.toThrow("Clan not found.");
    });
});

describe("fetchLeaderboard", () => {
    afterEach(() => jest.clearAllMocks());

    it("maps API response to LeaderboardEntry array", async () => {
        const apiResponse = [
            { username: "Player1", score: 9999 },
            { username: "Player2", score: 8888 },
        ];
        mockedAxios.get.mockResolvedValueOnce({ data: apiResponse });

        const result = await fetchLeaderboard("default", "player", "skills", "total_level", 1, 100);

        expect(result.entries).toHaveLength(2);
        expect(result.entries[0]).toMatchObject({ rank: 1, name: "Player1" });
        expect(result.entries[1]).toMatchObject({ rank: 2, name: "Player2" });
    });

    it("returns empty entries on 404", async () => {
        mockIsAxiosError();
        mockedAxios.get.mockRejectedValueOnce({
            isAxiosError: true,
            response: { status: 404 },
        });

        const result = await fetchLeaderboard("default", "player", "skills", "total_level");

        expect(result.entries).toHaveLength(0);
        expect(result.totalCount).toBe(0);
    });
});

const notFound = { isAxiosError: true, response: { status: 404 } };

describe("fetchClanLeaderboardProfile", () => {
    beforeEach(() => {
        mockedAxios.get.mockReset();
        mockIsAxiosError();
    });

    it("asks only for the default ranking when the clan is there", async () => {
        const profile = { fields: { zeus: { score: 1, rank: 2 } } };
        mockedAxios.get.mockResolvedValueOnce({ data: profile });

        await expect(fetchClanLeaderboardProfile("BDP")).resolves.toEqual(profile);
        expect(mockedAxios.get).toHaveBeenCalledTimes(1);
    });

    it("falls back to the ironman rankings", async () => {
        const profile = { fields: { zeus: { score: 1, rank: 2 } } };
        mockedAxios.get.mockImplementation((url) =>
            url.includes("groupironman")
                ? Promise.resolve({ data: profile })
                : Promise.reject(notFound)
        );

        await expect(fetchClanLeaderboardProfile("GCBT")).resolves.toEqual(profile);
    });

    it("returns null when no ranking has the clan", async () => {
        mockedAxios.get.mockRejectedValue(notFound);
        await expect(fetchClanLeaderboardProfile("Ghost")).resolves.toBeNull();
    });

    it("throws on other errors, so a failure is not remembered as unranked", async () => {
        mockedAxios.get.mockRejectedValue({ isAxiosError: true, response: { status: 500 } });
        await expect(fetchClanLeaderboardProfile("BDP")).rejects.toThrow();
    });
});

describe("fetchClanLogs", () => {
    beforeEach(() => {
        mockedAxios.get.mockReset();
        mockIsAxiosError();
    });

    it("loads all logs of a member with one request", async () => {
        const logs = [{ timestamp: "2026-12-29T10:00:00Z", message: "hi" }];
        mockedAxios.get.mockResolvedValueOnce({ data: logs });

        await expect(fetchClanLogs("My Clan", 500, "Some One")).resolves.toEqual(logs);
        expect(mockedAxios.get).toHaveBeenCalledTimes(1);
        expect(mockedAxios.get).toHaveBeenCalledWith(
            expect.stringContaining("/Clan/logs/clan/My%20Clan/Some%20One"),
            expect.objectContaining({ params: { skip: 0, limit: 500 } })
        );
    });

    it("returns no logs on 404", async () => {
        mockedAxios.get.mockRejectedValueOnce(notFound);
        await expect(fetchClanLogs("Ghost", 500)).resolves.toEqual([]);
    });
});

describe("fetchClanExperience", () => {
    beforeEach(() => {
        mockedAxios.get.mockReset();
        mockIsAxiosError();
    });

    it("returns null when nobody gained XP", async () => {
        mockedAxios.get.mockRejectedValueOnce(notFound);
        await expect(fetchClanExperience("Ghost", 168)).resolves.toBeNull();
    });

    it("throws on other errors, so a failure is not shown as no activity", async () => {
        mockedAxios.get.mockRejectedValueOnce({ isAxiosError: true, response: { status: 500 } });
        await expect(fetchClanExperience("BDP", 168)).rejects.toThrow();
    });
});

describe("fetchClanCupStandings", () => {
    const standings = [{ objective: "Mining", score: 1, rank: 2 }];

    beforeEach(() => {
        mockedAxios.get.mockReset();
        mockIsAxiosError();
    });

    it("finds an ironman clan after the default mode has no results", async () => {
        mockedAxios.get.mockImplementation((_url, config) =>
            (config?.params as { gameMode: string }).gameMode === "ironman"
                ? Promise.resolve({ data: standings })
                : Promise.reject(notFound)
        );

        await expect(fetchClanCupStandings("Stark", true)).resolves.toEqual(standings);
        expect(mockedAxios.get).toHaveBeenCalledWith(
            expect.stringContaining("/ClanCup/standings/Stark"),
            expect.objectContaining({ params: { gameMode: "default", previousCup: true } })
        );
    });

    it("returns no standings when the clan is in no cup", async () => {
        mockedAxios.get.mockRejectedValue(notFound);
        await expect(fetchClanCupStandings("Ghost", false)).resolves.toEqual([]);
    });
});
