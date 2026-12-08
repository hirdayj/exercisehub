# Exercise Hub audit (December 2026)

This audit covers the site as it was on GitHub Pages (one 1,867-line `index.html`) and what this branch changes. It follows the `impeccable` audit method (five areas, each scored 0 to 4), with the `impeccable detect` scanner run in Chromium at 375px and 1280px, plus a read of the code, the data and how the site is deployed.

## Scores

| Area | Before | After | What decided it |
|---|---|---|---|
| Accessibility | 2 | 3 | The faint text colour failed WCAG AA contrast in 7 places (3.5:1). Disabled buttons sat at 45% opacity. Phone numbers and websites were plain text, not links. |
| Performance | 2 | 3 | Everything lived in one 153 KB HTML file, including an inlined logo. The map library loaded from a third-party CDN and blocked rendering. |
| Theming | 3 | 3 | The colours are tokens in `:root` and used consistently. A few pin and badge colours are hard-coded. The site is light only, and says so (`color-scheme: light`). |
| Responsive | 2 | 3 | On a phone the filter panel filled the whole first screen before any result, and the search bar on the results page ran off the right edge. |
| Implementation integrity | 1 | 3 | The data was hard-coded in the page. If the map library failed to load, the results page went completely blank. A "Recommended" sort ranked programs, which read as an endorsement. |
| **Total** | **10/20 (acceptable)** | **14/20 (good)** | |

## Fixed on this branch

### P0: blocking

- **A failed map load blanked the results page.** Leaflet, the map library, came from `cdnjs.cloudflare.com`. When that host was blocked (some hospital and clinic networks block CDNs), the script stopped before any results were drawn, so the list was empty, not just the map. Leaflet is now served from the site itself, and if it still fails, the page shows "The map couldn't load. Every result is still in the list." The before screenshot shows the blank page.
- **The directory was 12 hard-coded programs.** It now holds 111 listings in a Cloudflare D1 database (110 shown, one hidden duplicate): the 12 original programs plus the student's 99 (43 facilities, 41 programs and 15 walking routes). The page loads them from `/api/listings`, with loading and error states and a retry button.

### P1: major

- **Contrast.** `--ink-faint` changed from `#9A857D` (3.5:1) to `#76625A` (5.7:1 on white, at least 4.6:1 on every background in the palette). This fixes the tagline, subtitles, placeholders and footer legal text. A re-scan finds no contrast failures.
- **Dead header and footer buttons.** "Suggest a program" is now an email link to the address already in the footer. "About" had no page behind it, so I removed it until one exists.
- **Facts the source didn't confirm were shown as facts.** The new data keeps "not confirmed" as its own state: cost shows "Not confirmed", and referral and wheelchair badges appear only when the source states them. The wheelchair filter is now worded "Wheelchair access confirmed".
- **Closures were invisible.** 12 sheet rows carry closures or equipment outages (Bennetto, Sir Winston Churchill, the Jimmy Thompson pool, out-of-service pool lifts). They now show a "Check before you go" notice on the card and in the detail panel.
- **The clinical boundary was missing.** The sheet's own rules say a listing "does not imply cardiac safety, exercise clearance, clinician endorsement or accessibility". The results page and every detail panel now say so in plain words.
- **The "Recommended" sort** is now "Fewest barriers to join": no referral and no fee first. It is not a ranking of quality, which the sheet explicitly rules out.
- **Phone layout.** On phones, filters fold behind a "Show filters" button and the results search bar wraps instead of overflowing.

### P2: minor

- Phone numbers are `tel:` links and websites are real links. Only `http` and `https` links are allowed.
- Every listing shows the date its details were last checked.
- A "Print this list" button with a print stylesheet. The sheet's access plan asks for paper copies for older patients.
- Badge text went from 11.5px to 12.5px and the search-bar labels from 10px to 11px.
- Search now also matches activities, area, address, category and audience.
- Headings balance across lines (`text-wrap: balance`).
- The page has a meta description and a theme colour.
- A new logo: "ExerciseHub" in Geist, "Exercise" in espresso and "Hub" in blush-deep, drawn as a sharp SVG instead of a blurry 170×96 PNG. It comes with an SVG favicon, a 32px PNG fallback and an iPhone home-screen icon. The options considered are in `design/logo/`.

### Security and hosting

- The site moved from GitHub Pages to a Cloudflare Worker, so it can have headers and a database.
- Every response now carries `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and a `Permissions-Policy` that allows location only for this site.
- A Content Security Policy is sent in **report-only** mode. It logs anything it would block without breaking the page. Once the live site's console shows no warnings, switch it to enforcing (see below).
- `www.exercisehub.ca` and any other hostname redirect to `exercisehub.ca`.

## Phone and tablet testing

`scripts/mobile-check.cjs` drives the site by touch as an iPhone SE, iPhone 15 Pro, Pixel 7 and iPad mini, in Chromium's device emulation. All 88 checks pass: guided search, filters, list and map, the detail panel, saving, tap-to-call, postal search, the back button, landscape, 130% text, tap targets and text-box sizes. Testing found and fixed these:

- **iPhones zoomed into the page when a search box was tapped**, because the boxes used text under 16px. They now use 16px on phones and tablets.
- **Tap targets were tiny.** The save icon was 21px, phone links 15px tall and the distance slider 16px. The tap areas are now at least 24px, and the save icon is 45px.
- **On a phone, no result showed on the first screen.** The search bar no longer stays pinned on phones, and "View saved" and "Show filters" share one row.
- The sort row wrapped badly ("Sort / by", "Print this / list"), and a phone-only layout bug made the page wider than the screen.
- Tapping a tile flashed blue (the browser's default tap highlight).

These checks use Chromium, not Safari. Before launch, try the site by hand on a real iPhone: the address search box, tapping a phone number, and directions opening Google Maps.

## Still open

| Priority | Issue | What to do |
|---|---|---|
| P1 | **The 12 original programs aren't backed by the research sheet.** They have no duplicates among themselves, and the sheet's one duplicate (its PACE umbrella row, which repeats the six PACE programs) is hidden; see `DUPLICATES` in `scripts/build-seed.mjs`. None of them appears in it by name. All 12 say "wheelchair accessible", and several costs and phone numbers differ from what the sheet found for the same host (PACE's sheet row says "Contact program for fees" and uses extension 27223). | Someone should call PACE, the YMCA and the City and confirm each one. Until then they show as written. |
| P1 | **The Google Maps key is in the page.** This is normal for a browser key, but it must be restricted, or anyone can run up its bill. | Google Cloud Console → APIs & Services → Credentials → the key → Application restrictions → Websites: add `exercisehub.ca/*` and `www.exercisehub.ca/*`. Place search breaks on the new domain until you do. |
| P2 | Some addresses won't place on the map. About 8 trails give a starting point ("Foot of Harbour Front Dr near Bay St N") rather than a street address, so the geocoder may fail on them. | They still appear in the list. Once the scheduled job has run, `SELECT id, address FROM listings WHERE geocode_status = 'failed'` lists them, and coordinates can be set by hand with `geocode_status = 'manual'`. |
| P2 | The detail panel doesn't trap keyboard focus. Tab can leave it while it is open, though Escape closes it and focus returns to where it was. | Add a focus trap. |
| P2 | Filter chips are about 32px tall. That passes WCAG 2.2 AA (24px) but is under the 44px the design guides recommend. | Make them taller in the next design pass. |
| P2 | On the smallest phones (iPhone SE), the first result starts just below the first screen, under the care-team note. | Consider a shorter note on phones. |
| P2 | Some data is already stale. The sheet was checked on 2026-10-21. Sir Wilfrid Laurier's one-day closure has passed, and two "reopening Fall 2026" notes need rechecking. | Recheck, edit `data/listings.json`, then run the importer (README). |
| P3 | In the Terms and Privacy pages, the h1 is followed by an h3 "Contents", skipping a level. | Change that heading to an h2. |
| P3 | The Figtree font loads from Google Fonts. The privacy policy discloses this. | Self-host it if you want no third-party requests at all. |
| P3 | Saved listings are forgotten on reload. This is **intentional**: privacy policy 6.2 promises they are held only in memory. | Keep it unless the policy changes. |
| — | The sheet calls itself "CARDIOACTIVE \| Greater Hamilton Movement Resource Hub", not Exercise Hub. | Credit the student project as you see fit. |

## What's working well

- The palette is warm and consistent, built from colour tokens, with clear focus outlines (`:focus-visible`) throughout.
- Shareable search URLs: every filter is in the address bar.
- A careful guided search for people who don't want to face a wall of filters.
- Good keyboard support on the tiles, chips and tabs, which use `aria-pressed`, `aria-selected` and labelled controls.
- A thorough privacy policy and terms of use.
