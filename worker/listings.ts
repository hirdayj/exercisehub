// The one place that reads listings from the database and shapes them for the page.

export type Kind = "program" | "facility" | "trail";

export interface ListingRow {
  id: string;
  kind: Kind;
  name: string;
  host: string | null;
  summary: string | null;
  area: string | null;
  address: string | null;
  municipality: string | null;
  lat: number | null;
  lng: number | null;
  mode: string | null;
  category: string | null;
  audience: string | null;
  activities: string | null;
  populations: string;
  tags: string;
  cost: string | null;
  cost_text: string | null;
  referral: number | null;
  accessible: number | null;
  accessibility: string | null;
  schedule: string | null;
  eligibility: string | null;
  how_to_join: string | null;
  phone: string | null;
  website: string | null;
  status: string | null;
  alert: number;
  surface: string | null;
  length: string | null;
  checked_on: string | null;
}

/** What the page receives. Booleans stay null when the source didn't confirm them. */
export interface Listing extends Omit<ListingRow, "populations" | "tags" | "referral" | "accessible" | "alert"> {
  populations: string[];
  tags: string[];
  referral: boolean | null;
  accessible: boolean | null;
  alert: boolean;
}

const COLUMNS = `id, kind, name, host, summary, area, address, municipality, lat, lng, mode, category,
  audience, activities, populations, tags, cost, cost_text, referral, accessible, accessibility,
  schedule, eligibility, how_to_join, phone, website, status, alert, surface, length, checked_on`;

const bool = (n: number | null) => (n === null ? null : n === 1);

function parseList(json: string): string[] {
  try {
    const v: unknown = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function toListing(row: ListingRow): Listing {
  return {
    ...row,
    populations: parseList(row.populations),
    tags: parseList(row.tags),
    referral: bool(row.referral),
    accessible: bool(row.accessible),
    alert: row.alert === 1,
  };
}

export async function listPublished(db: D1Database): Promise<Listing[]> {
  const { results } = await db
    .prepare(`SELECT ${COLUMNS} FROM listings WHERE published = 1 ORDER BY kind, name`)
    .all<ListingRow>();
  return results.map(toListing);
}

export async function getPublished(db: D1Database, id: string): Promise<Listing | null> {
  const row = await db
    .prepare(`SELECT ${COLUMNS} FROM listings WHERE published = 1 AND id = ?`)
    .bind(id)
    .first<ListingRow>();
  return row ? toListing(row) : null;
}
