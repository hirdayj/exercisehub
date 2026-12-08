# Exercise Hub

A directory of exercise programs, gyms, pools, community centres and walking routes in Hamilton, Ontario: https://exercisehub.ca

It is a Cloudflare Worker with a D1 database. `CLAUDE.md` explains how it is built, the data rules and how it deploys. `docs/audit.md` is the latest design and accessibility audit.

## Run it locally

```bash
npm ci
npm run db:migrate:local   # build the local database from migrations/
npm run dev                # http://localhost:8787
npm run check              # type check, lint and tests
```

## Update the listings

1. Edit `data/listings.json` (from the research sheet, see `data/sheet-notes.md`) or `data/curated.json`.
2. `node scripts/build-seed.mjs migrations/0003_import_<what>.sql`
3. Commit and open a pull request. The new migration is applied when it deploys.
