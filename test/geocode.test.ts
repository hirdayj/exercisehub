import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { buildQuery, geocodePending, inBounds } from "../worker/geocode";

const UA = "ExerciseHub-test";
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

async function status(id: string) {
  return env.DB.prepare("SELECT lat, lng, geocode_status, geocode_tries FROM listings WHERE id = ?").bind(id)
    .first<{ lat: number | null; lng: number | null; geocode_status: string; geocode_tries: number }>();
}

describe("geocoding", () => {
  beforeEach(async () => {
    // Leave exactly two pending rows so each test controls what the fake geocoder sees.
    await env.DB.prepare("UPDATE listings SET geocode_status = 'failed' WHERE geocode_status = 'pending'").run();
    await env.DB.prepare(`UPDATE listings SET geocode_status = 'pending', geocode_tries = 0, lat = NULL, lng = NULL
                          WHERE id IN ('ancaster-aquatic-centre', 'rosedale-seniors-club')`).run();
  });

  it("builds a query with the province, without repeating the town", () => {
    expect(buildQuery("47 Meadowbrook Dr, Ancaster", "Hamilton (ON)")).toBe("47 Meadowbrook Dr, Ancaster, Hamilton, Ontario, Canada");
    expect(buildQuery("100 Greenhill Ave, Hamilton", "Hamilton (ON)")).toBe("100 Greenhill Ave, Hamilton, Ontario, Canada");
  });

  it("only accepts points in the Hamilton area", () => {
    expect(inBounds(43.2557, -79.8711)).toBe(true);
    expect(inBounds(43.6532, -79.3832)).toBe(false); // Toronto
  });

  it("stores coordinates it finds and names the app in every request", async () => {
    const seen: string[] = [];
    const fetcher = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      seen.push(new Headers(init?.headers).get("User-Agent") ?? "");
      return json([{ lat: "43.21", lon: "-79.98" }]);
    }) as typeof fetch;
    const r = await geocodePending(env.DB, { userAgent: UA, fetcher, pauseMs: 0 });
    expect(r).toEqual({ checked: 2, placed: 2, failed: 0 });
    expect(seen).toEqual([UA, UA]);
    expect(await status("ancaster-aquatic-centre")).toMatchObject({ lat: 43.21, lng: -79.98, geocode_status: "ok" });
  });

  it("marks an address it can't find, and retries network errors", async () => {
    let call = 0;
    const fetcher = (async () => (++call === 1 ? json([]) : json({}, 503))) as typeof fetch;
    const r = await geocodePending(env.DB, { userAgent: UA, fetcher, pauseMs: 0 });
    expect(r.placed).toBe(0);
    const states = [await status("ancaster-aquatic-centre"), await status("rosedale-seniors-club")].map((s) => s?.geocode_status).sort();
    expect(states).toEqual(["failed", "pending"]);
  });

  it("rejects results outside the area", async () => {
    const fetcher = (async () => json([{ lat: "43.65", lon: "-79.38" }])) as typeof fetch;
    await geocodePending(env.DB, { userAgent: UA, fetcher, pauseMs: 0 });
    expect((await status("rosedale-seniors-club"))?.lat).toBeNull();
  });

  it("never touches listings placed by hand", async () => {
    const fetcher = (async () => json([{ lat: "43.1", lon: "-79.9" }])) as typeof fetch;
    await geocodePending(env.DB, { userAgent: UA, fetcher, pauseMs: 0 });
    expect(await status("pace-macwheelers")).toMatchObject({ geocode_status: "manual", lat: 43.2644 });
  });
});
