// Turns the directory data in data/ into a database migration.
//
//   node scripts/build-seed.mjs migrations/0002_import_listings.sql
//
// Inputs:
//   data/listings.json  the student research sheet, extracted verbatim (see data/sheet-notes.md)
//   data/curated.json   the 12 programs written for the first version of the site
//
// The migration upserts by id, so running a newer import as a new migration updates rows in
// place. Coordinates already found are kept unless the address changed, and coordinates
// placed by hand ('manual') are never overwritten.
import { readFileSync, writeFileSync } from "node:fs";

const out = process.argv[2];
if (!out) {
  console.error("Usage: node scripts/build-seed.mjs <migration file to write>");
  process.exit(1);
}

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const sheet = read("data/listings.json");
const curated = read("data/curated.json");

const OLDER = /55\+|older adult|senior/i;

// Sheet rows that repeat a listing already in the directory. They stay in the database for
// the record but aren't shown. Give the listing that covers them and why.
const DUPLICATES = {
  "mcmaster-pace-physical-activity-centre-of-excellence":
    "The umbrella entry for PACE. Its six programs are listed one by one (pace-*), at the same address.",
};

/** Filter keys for "who it's for". Only from wording that says so plainly. */
function populationsFor(row) {
  const text = `${row.audience ?? ""} ${row.name}`;
  return OLDER.test(text) ? ["older"] : [];
}

function tagsFor(row) {
  const tags = [];
  if (row.kind === "trail") tags.push("Outdoor route");
  if (row.extra?.Subtype) tags.push(row.extra.Subtype);
  else if (row.category) tags.push(row.category);
  if (populationsFor(row).includes("older")) tags.push("Adults 55+");
  return [...new Set(tags)].slice(0, 3);
}

function fromSheet(row) {
  return {
    id: row.id,
    kind: row.kind,
    name: row.name,
    host: row.host,
    summary: row.activities,
    area: row.area,
    address: row.address,
    municipality: row.municipality,
    lat: null,
    lng: null,
    geocode_status: row.address ? "pending" : "none",
    mode: "in-person",
    category: row.extra?.Subtype ?? row.category,
    audience: row.audience,
    activities: row.activities,
    populations: populationsFor(row),
    tags: tagsFor(row),
    cost: row.cost,
    cost_text: row.cost_text,
    referral: null,
    accessible: null,
    accessibility: row.accessibility,
    schedule: null,
    eligibility: row.audience,
    how_to_join: row.registration,
    phone: row.phone,
    website: row.website,
    status: row.status,
    alert: row.alert ? 1 : 0,
    surface: row.surface,
    length: row.length,
    notes: row.notes,
    extra: row.extra ?? {},
    source: "sheet-2026-10",
    checked_on: row.checked_on,
    published: DUPLICATES[row.id] ? 0 : 1,
  };
}

function fromCurated(p) {
  const online = p.lat == null;
  return {
    id: p.id,
    kind: "program",
    name: p.name,
    host: p.org,
    summary: p.blurb,
    area: null,
    address: p.address,
    municipality: "Hamilton (ON)",
    lat: p.lat,
    lng: p.lng,
    geocode_status: online ? "none" : "manual",
    mode: p.mode,
    category: null,
    audience: null,
    activities: null,
    populations: p.pops,
    tags: p.tags.map((t) => t[1]),
    cost: p.cost,
    cost_text: null,
    referral: p.referral ? 1 : 0,
    accessible: p.accessible ? 1 : 0,
    accessibility: null,
    schedule: p.schedule,
    eligibility: p.eligibility,
    how_to_join: p.apply,
    phone: p.phone,
    website: p.web ? (p.web.startsWith("http") ? p.web : `https://${p.web}`) : null,
    status: null,
    alert: 0,
    surface: null,
    length: null,
    notes: null,
    extra: {},
    source: "curated",
    checked_on: null,
    published: 1,
  };
}

const rows = [...curated.map(fromCurated), ...sheet.map(fromSheet)];

for (const id of Object.keys(DUPLICATES)) {
  if (!rows.some((r) => r.id === id)) throw new Error(`DUPLICATES names a listing that doesn't exist: ${id}`);
}

// Refuse an import that would show the same place twice: same id, or the same name once case,
// punctuation and "the" are ignored. A different program at a shared address is fine.
const ids = new Set();
const names = new Map();
const normal = (n) => n.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[’'`]/g, "").replace(/\bthe\b/g, "").replace(/[^a-z0-9]+/g, " ").trim();
for (const r of rows) {
  if (ids.has(r.id)) throw new Error(`Duplicate id: ${r.id}`);
  ids.add(r.id);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id)) throw new Error(`Bad id: ${r.id}`);
  if (!r.published) continue;
  const key = normal(r.name);
  if (names.has(key)) throw new Error(`Two listings named "${r.name}": ${names.get(key)} and ${r.id}. Add one to DUPLICATES.`);
  names.set(key, r.id);
}

const COLS = Object.keys(rows[0]);
const KEEP_IF_SAME_ADDRESS = new Set(["lat", "lng", "geocode_status"]);

function sql(v) {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "NULL";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "object") v = JSON.stringify(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

const update = COLS.filter((c) => c !== "id").map((c) => {
  if (!KEEP_IF_SAME_ADDRESS.has(c)) return `${c} = excluded.${c}`;
  // iif() rather than CASE: Wrangler's migration splitter mis-reads several CASE…END in one statement.
  return `${c} = iif(listings.geocode_status = 'manual' AND excluded.geocode_status <> 'manual', listings.${c},
    iif(excluded.geocode_status IN ('manual', 'none'), excluded.${c},
    iif(listings.address IS excluded.address, listings.${c}, excluded.${c})))`;
});
update.push(`geocode_tries = iif(listings.address IS excluded.address, listings.geocode_tries, 0)`);
update.push(`updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`);

const statements = rows.map((r) =>
  `INSERT INTO listings (${COLS.join(", ")})\nVALUES (${COLS.map((c) => sql(r[c])).join(", ")})\n` +
  `ON CONFLICT (id) DO UPDATE SET\n  ${update.join(",\n  ")};`);

writeFileSync(out,
  `-- Generated by scripts/build-seed.mjs from data/listings.json and data/curated.json. Do not edit by hand.\n` +
  `-- ${rows.length} listings: ${curated.length} curated, ${sheet.length} from the research sheet.\n\n` +
  statements.join("\n\n") + "\n");
console.log(`Wrote ${rows.length} listings to ${out}`);
