/** @jest-environment node */
import { proxyCached } from "@/lib/api/proxy";

const URL = "https://query.idleclans.com/api/anything";
const originalFetch = global.fetch;

describe("proxyCached", () => {
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it("lets the CDN share an answer for the given time", async () => {
    global.fetch = jest.fn(async () => Response.json([1, 2]));

    const response = await proxyCached(URL, 60);
    await expect(response.json()).resolves.toEqual([1, 2]);
    expect(response.headers.get("cache-control")).toBe(
      "public, s-maxage=60, stale-while-revalidate=60"
    );
  });

  it("does not let the CDN keep a failure", async () => {
    global.fetch = jest.fn(async () => new Response(null, { status: 429 }));
    const refused = await proxyCached(URL, 60);
    expect(refused.status).toBe(429);
    expect(refused.headers.get("cache-control")).toBeNull();

    global.fetch = jest.fn().mockRejectedValue(new TypeError("fetch failed"));
    const unreachable = await proxyCached(URL, 60);
    expect(unreachable.status).toBe(502);
    expect(unreachable.headers.get("cache-control")).toBeNull();
  });
});
