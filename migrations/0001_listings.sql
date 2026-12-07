-- Every place, program and route the directory lists.
-- kind: 'program' (a class or service), 'facility' (a gym, pool or centre), 'trail' (an outdoor route).
-- Text copied from a source keeps its wording. Blank means "not confirmed", never "no".
CREATE TABLE listings (
  id              TEXT PRIMARY KEY,                -- stable kebab-case slug, used in URLs
  kind            TEXT NOT NULL CHECK (kind IN ('program', 'facility', 'trail')),
  name            TEXT NOT NULL,
  host            TEXT,                            -- the organisation that runs it
  summary         TEXT,                            -- one or two plain sentences for the card
  area            TEXT,                            -- neighbourhood, e.g. "Ancaster / Alberton"
  address         TEXT,
  municipality    TEXT,
  lat             REAL,
  lng             REAL,
  -- 'pending' waits for the geocoder, 'ok' has coordinates, 'failed' needs a person to look,
  -- 'manual' was placed by hand (never overwritten), 'none' has no address to place (online).
  geocode_status  TEXT NOT NULL DEFAULT 'pending'
                  CHECK (geocode_status IN ('pending', 'ok', 'failed', 'manual', 'none')),
  geocode_tries   INTEGER NOT NULL DEFAULT 0,
  mode            TEXT CHECK (mode IN ('in-person', 'online', 'hybrid')),
  category        TEXT,                            -- facility or trail type, as the source words it
  audience        TEXT,
  activities      TEXT,
  populations     TEXT NOT NULL DEFAULT '[]',      -- JSON array of filter keys: cardiac, cancer, neuro, older, joint, youth
  tags            TEXT NOT NULL DEFAULT '[]',      -- JSON array of short labels shown on the card
  cost            TEXT CHECK (cost IN ('free', 'membership', 'paid', 'varies')),  -- NULL = not confirmed
  cost_text       TEXT,
  referral        INTEGER CHECK (referral IN (0, 1)),     -- NULL = not confirmed
  accessible      INTEGER CHECK (accessible IN (0, 1)),   -- NULL = not confirmed
  accessibility   TEXT,
  schedule        TEXT,
  eligibility     TEXT,
  how_to_join     TEXT,
  phone           TEXT,
  website         TEXT,
  status          TEXT,                            -- the source's status note, verbatim
  alert           INTEGER NOT NULL DEFAULT 0 CHECK (alert IN (0, 1)),  -- closure or "confirm first" warning
  surface         TEXT,
  length          TEXT,
  notes           TEXT,
  extra           TEXT NOT NULL DEFAULT '{}',      -- any other source columns, as JSON
  source          TEXT NOT NULL,                   -- 'curated' or 'sheet-2026-10'
  checked_on      TEXT,                            -- YYYY-MM-DD the details were last confirmed
  published       INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0, 1)),
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX listings_kind ON listings (kind) WHERE published = 1;
CREATE INDEX listings_geocode ON listings (geocode_status);
