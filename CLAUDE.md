# Exercise Hub

A free public directory of exercise programs, gyms, pools, community centres and walking routes in Hamilton, Ontario, for patients to discuss with their care team. It is an initiative of Curnew Health. It is live at **https://exercisehub.ca**.

## About me

I am not a professional developer. Explain what you are doing in plain language, and define a technical term the first time you use it. When a step needs me (a dashboard click, a key to paste), tell me exactly what to do and where.

## How it is built and deployed

- A **Cloudflare Worker** (`worker/`, using Hono) serves the site from `public/` and a small read-only API, `GET /api/listings` and `GET /api/listings/:id`.
- The data is in **Cloudflare D1**, database `exercisehub-db`. Every schema or data change is a new file in `migrations/`. Never edit a migration after it is merged.
- **Workers Builds** deploys when `main` changes. Its deploy command is `npx wrangler d1 migrations apply exercisehub-db --remote && npx wrangler deploy`, so new migrations reach the live database before the code that needs them.
- Never run `wrangler deploy`, `wrangler login`, or anything else that needs Cloudflare credentials from a session. Work on a branch, run `npm run check`, then open a pull request.
- Test locally with `npm run db:migrate:local`, `npm run dev`, and `npm test`. Tests use Vitest in a local copy of the Workers runtime.
- `.npmrc` sets `legacy-peer-deps=true` to get past an npm bug with Vitest's peer dependencies. Keep `wrangler` pinned to the version `@cloudflare/vitest-pool-workers` supports, or the tests hang on start.
- The front end is plain HTML, CSS and JavaScript (`public/index.html`, `public/css/app.css`, `public/js/app.js`), with no build step. Leaflet is self-hosted in `public/vendor/leaflet/`.
- A scheduled job (every 15 minutes) uses OpenStreetMap's Nominatim to give map positions to listings that have an address but no coordinates. It makes at most one request a second, under a named user agent, and sends only public facility addresses.

## Data rules (these come first)

- Text copied from a source keeps its wording. **Blank means "not confirmed", never "no".** Do not infer cost, suitability, accessibility or referral needs. Store `NULL` and show "Not confirmed".
- No scoring, ranking by quality, or matching people to programs. The sheet's clinical boundary: listing a place is not medical advice, exercise clearance or an endorsement, and facility accessibility is not medical suitability. Keep the care-team note on the results page and in the detail panel.
- Never claim patient input or testing that hasn't happened.
- To update the data: edit `data/listings.json` (the sheet) or `data/curated.json` (the original 12), then run `node scripts/build-seed.mjs migrations/NNNN_import_<what>.sql` and commit the new migration. The import updates rows by id and keeps map positions found earlier unless the address changed.
- Don't add anything that collects a visitor's personal information without asking me first. The privacy policy promises that filter choices and saved listings live only in the browser's memory.

## Design

- The palette, fonts and spacing are the tokens at the top of `public/css/app.css`: espresso, blush and the soft category tints, in Figtree. Use tokens, not new hard-coded colours.
- Check every screen at 375px, 768px and 1280px. Meet WCAG AA contrast, with visible focus outlines and keyboard access, and aim for 44px touch targets. Many visitors are older adults, so keep text sizes generous.
- `.claude/skills/` holds the design skills shared with Fieldnote: `impeccable`, `interface-design`, `emil-design-eng`, `frontend-design`, `design-taste-frontend`, `web-design-guidelines`, `minimalist-ui`, `shadcn`, `dashboard-design`, `ui-ux-pro-max`, `pwa-development` and `design-mobile-apps`. Use them for craft and reviews, but Exercise Hub's own tokens win wherever a skill suggests its own palette, fonts or house style.
  - `impeccable` runs `scripts/impeccable` (for example `CHROME_PATH=/opt/pw-browsers/chromium .claude/skills/impeccable/scripts/impeccable detect <url> --json`). It downloads its checked program from GitHub on first use. `docs/audit.md` is the last audit.
  - `ui-ux-pro-max`: use it for UX and accessibility rules only. Never use its `--design-system` palettes or let it write a `design-system/` folder.
  - `design-mobile-apps` talks to Sleek, a paid outside service. Ask me before using it.
  - `pwa-development`'s helper scripts need Deno, which isn't installed, so use its notes only.

## Definition of done

1. `npm run check` passes (type check, lint, tests).
2. The pull request explains in plain language what changed, anything I must do, and how to check it on the live site.
3. Interface changes include screenshots at 375px and 1280px.
