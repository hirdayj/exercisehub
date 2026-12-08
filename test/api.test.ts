import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import { canonicalRedirect } from "../worker/index";
import type { Listing } from "../worker/listings";

const get = (path: string, init?: RequestInit) => exports.default.fetch(new Request(`https://example.com${path}`, init));

describe("listings API", () => {
  it("returns every imported listing, with the three kinds", async () => {
    const res = await get("/api/listings");
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toContain("public");
    const { listings } = (await res.json()) as { listings: Listing[] };
    expect(listings).toHaveLength(110);
    const kinds = Object.groupBy(listings, (l) => l.kind);
    expect(kinds.facility).toHaveLength(43);
    expect(kinds.program).toHaveLength(52);
    expect(kinds.trail).toHaveLength(15);
  });

  it("shows each place once", async () => {
    const { listings } = (await (await get("/api/listings")).json()) as { listings: Listing[] };
    const names = listings.map((l) => l.name.toLowerCase().trim());
    expect(new Set(names).size).toBe(names.length);
    // The sheet's PACE umbrella entry repeats the six PACE programs, so it is hidden.
    expect(listings.filter((l) => l.host?.startsWith("PACE"))).toHaveLength(6);
    expect((await get("/api/listings/mcmaster-pace-physical-activity-centre-of-excellence")).status).toBe(404);
  });

  it("keeps unconfirmed facts as null instead of guessing", async () => {
    const { listings } = (await (await get("/api/listings")).json()) as { listings: Listing[] };
    const fromSheet = listings.find((l) => l.id === "rosedale-seniors-club")!;
    expect(fromSheet.accessible).toBeNull();
    expect(fromSheet.referral).toBeNull();
    expect(fromSheet.populations).toEqual(["older"]);
    expect(fromSheet.lat).toBeNull();
    const closed = listings.filter((l) => l.alert);
    expect(closed.length).toBe(12);
  });

  it("returns one listing, and 404 for an unknown id", async () => {
    const ok = await get("/api/listings/pace-macwheelers");
    expect(ok.status).toBe(200);
    const { listing } = (await ok.json()) as { listing: Listing };
    expect(listing.name).toBe("MacWheelers");
    expect(listing.lat).toBeCloseTo(43.2644);
    expect((await get("/api/listings/does-not-exist")).status).toBe(404);
    expect((await get("/api/nothing")).status).toBe(404);
  });

  it("reports health", async () => {
    const res = await get("/api/health");
    expect(await res.json()).toEqual({ ok: true, listings: 110 });
  });
});

describe("site", () => {
  it("serves the page with security headers", async () => {
    const res = await get("/");
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("<title>");
    expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(res.headers.get("Strict-Transport-Security")).toContain("max-age");
    expect(res.headers.get("Content-Security-Policy-Report-Only")).toContain("default-src 'self'");
  });

  it("sends other hostnames to the main domain, keeping the path and search", () => {
    expect(canonicalRedirect(new URL("https://www.exercisehub.ca/api/listings?x=1"), "exercisehub.ca"))
      .toBe("https://exercisehub.ca/api/listings?x=1");
    expect(canonicalRedirect(new URL("http://exercisehub.workers.dev/"), "exercisehub.ca")).toBe("https://exercisehub.ca/");
    expect(canonicalRedirect(new URL("https://exercisehub.ca/"), "exercisehub.ca")).toBeNull();
    expect(canonicalRedirect(new URL("http://localhost:8787/"), "exercisehub.ca")).toBeNull();
  });

  it("serves the self-hosted map library", async () => {
    const res = await get("/vendor/leaflet/leaflet.js");
    expect(res.status).toBe(200);
  });
});
