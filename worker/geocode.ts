// Places listings on the map. The source sheet has addresses but no coordinates, so a scheduled
// job looks a few up at a time with OpenStreetMap's Nominatim service, within its usage policy
// (one request a second, a named app, no bulk runs): https://operations.osmfoundation.org/policies/nominatim/
// Only public facility addresses are ever sent. Nothing about a visitor is.

const NOMINATIM = "https://nominatim.openstreetmap.org/search";
// Greater Hamilton, with room for nearby towns. Results outside it are rejected.
const BOUNDS = { south: 42.95, north: 43.55, west: -80.35, east: -79.45 };
const MAX_TRIES = 3;

export interface GeocodeOptions {
  limit?: number;
  fetcher?: typeof fetch;
  pauseMs?: number;
  userAgent: string;
}

interface Pending {
  id: string;
  address: string;
  municipality: string | null;
  geocode_tries: number;
}

export function buildQuery(address: string, municipality: string | null): string {
  const town = municipality && !address.toLowerCase().includes(municipality.toLowerCase().replace(/\s*\(on\)$/i, ""))
    ? `, ${municipality.replace(/\s*\(on\)$/i, "")}`
    : "";
  return `${address}${town}, Ontario, Canada`;
}

export function inBounds(lat: number, lng: number): boolean {
  return lat >= BOUNDS.south && lat <= BOUNDS.north && lng >= BOUNDS.west && lng <= BOUNDS.east;
}

async function lookUp(q: string, opts: GeocodeOptions): Promise<[number, number] | null> {
  const url = new URL(NOMINATIM);
  url.searchParams.set("q", q);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "ca");
  url.searchParams.set("viewbox", `${BOUNDS.west},${BOUNDS.north},${BOUNDS.east},${BOUNDS.south}`);
  url.searchParams.set("bounded", "1");
  const res = await (opts.fetcher ?? fetch)(url, { headers: { "User-Agent": opts.userAgent, Accept: "application/json" } });
  if (!res.ok) throw new Error(`geocoder answered ${res.status}`);
  const hits = (await res.json()) as Array<{ lat: string; lon: string }>;
  if (!hits.length) return null;
  const lat = Number(hits[0].lat), lng = Number(hits[0].lon);
  return Number.isFinite(lat) && Number.isFinite(lng) && inBounds(lat, lng) ? [lat, lng] : null;
}

/** Geocodes up to `limit` pending listings. Returns how many were placed and how many failed. */
export async function geocodePending(db: D1Database, opts: GeocodeOptions) {
  const limit = opts.limit ?? 20;
  const pause = opts.pauseMs ?? 1100;
  const { results } = await db
    .prepare(`SELECT id, address, municipality, geocode_tries FROM listings
              WHERE geocode_status = 'pending' AND address IS NOT NULL AND geocode_tries < ?
              ORDER BY geocode_tries, id LIMIT ?`)
    .bind(MAX_TRIES, limit)
    .all<Pending>();

  let placed = 0, failed = 0;
  for (const [i, row] of results.entries()) {
    if (i > 0 && pause) await new Promise((r) => setTimeout(r, pause));
    let point: [number, number] | null = null;
    let transient = false;
    try {
      point = await lookUp(buildQuery(row.address, row.municipality), opts);
    } catch {
      transient = true; // network or rate limit: try again next run
    }
    const tries = row.geocode_tries + 1;
    if (point) {
      placed++;
      await db.prepare(`UPDATE listings SET lat = ?, lng = ?, geocode_status = 'ok', geocode_tries = ?,
                        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ? AND geocode_status = 'pending'`)
        .bind(point[0], point[1], tries, row.id).run();
    } else {
      const giveUp = !transient || tries >= MAX_TRIES;
      if (giveUp) failed++;
      await db.prepare(`UPDATE listings SET geocode_tries = ?, geocode_status = ? WHERE id = ? AND geocode_status = 'pending'`)
        .bind(tries, giveUp ? "failed" : "pending", row.id).run();
    }
  }
  return { checked: results.length, placed, failed };
}
