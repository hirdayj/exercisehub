# Notes on the source spreadsheet

Source: Google Sheet `1fSuhtFvn96VLeJAsnWfOYyDDmhBqsC1zfe9s8URDk90`, read 2026-12-07 (read only, not edited). The research snapshot inside the sheet is dated **2026-10-21**, and every row has that "Checked on" date.

Files in this folder:

- `source/*.json`: every tab exactly as read (header row plus rows, as arrays). The data tabs had no hyperlinks or cell notes beyond the visible values (checked with grid data).
- `listings.json`: 99 normalized records (43 facilities, 41 programs, 15 trails).
- `sheet-notes.md`: this file.

## What the three text tabs say

### START HERE

The workbook is titled **"CARDIOACTIVE | Greater Hamilton Movement Resource Hub"**. Note that this is a different name from "Exercise Hub". It is a student research directory of real-world physical activity places in Hamilton, Dundas, Ancaster, Stoney Creek, Waterdown, Binbrook, Winona and nearby rural Hamilton, meant for patients to **discuss with their care team**. Facilities, programs at host sites, and outdoor routes each have their own tab. It also lists the 10 sources used (City of Hamilton rec centres, 55+ programs, seniors centres and clubs, YMCA, VON SMART (two sources), the Alzheimer Society Sit to Be Fit PDF, Conservation Hamilton and City trails), with their URLs.

Rules and disclaimers the site should show:

- **Medical note:** "Inclusion does not imply cardiac safety, exercise clearance, clinician endorsement or accessibility for every patient."
- **Unknown fields:** "Blank or “verify” means not researched or not confirmed. Do not infer cost or suitability."
- **Scoring:** none. "NOT INCLUDED at this stage, as requested."
- **How to use:** follow the URLs and phone contacts before giving patients any information.
- **Temporary closures:** Bennetto, Sir Winston Churchill, Jimmy Thompson, several lifts and one warm pool need special attention.
- **Municipal prices** vary, so check the City program finder. **Private gyms:** membership, program and accessibility details should be verified directly. **VON classes:** registration, times and public access should be confirmed. **Outdoor routes:** surface, slopes, washrooms, weather and winter maintenance vary.
- **Entry counts:** "43 facilities and gyms; 41 programs/sites; 15 outdoor opportunities".
- Supervisor feedback asks for paper and staff-assisted access for older patients (teach-back, printed contact sheets, non-digital options). **No patient feedback has been collected.** The two planning tabs are "future-use frameworks, not implemented clinic services or validated scoring."

### ACCESS & FEEDBACK PLAN (11 rows)

This tab is a plan for making the directory usable. Only two rows are current: "Current directory" ("Google Sheets research hub with 99 entries", not patient-tested, "Not clinical clearance; details must be rechecked") and **"Clinical boundary"** (CURRENT PRINCIPLE). The clinical boundary row says: "Facility accessibility is not medical suitability". The directory should be kept separate from care advice, with an explicit statement to "discuss individual exercise advice with care team; distinct cardiac rehabilitation". It also says "No scores or individualized exercise matching without clinical governance" and "Do not imply facilities are clinically endorsed".

Every other row is a FUTURE PROPOSAL: a large-print paper handout, staff-assisted demos with teach-back, keeping phone numbers visible and flagging entries without a verified phone, plain-language and high-contrast formats, asking about exercise preferences and practical barriers, a feedback loop, and a named maintainer to recheck closures, fees and hours. One row describes a "Long-term digital option": an accessible searchable website or app with postal-area, cost, activity and accessibility filters plus a printable version. That row is marked "Outside LIFESCI 3EP3 course scope" and says it requires resources and clinic approval.

For the site, this means:

- Show the clinical-boundary statement.
- Keep phone numbers prominent.
- Offer a printable view.
- Show the last-checked date.
- Do not present any score or matching.

### PATIENT INPUT PROMPTS (11 rows)

This tab holds optional future questions: activity preference, location, cost, travel, accessibility features, schedule, digital comfort, a teach-back on finding contact details, missing services, and the top two factors. Every row is "Proposed; not administered". The last row, **Governance**, is a "Mandatory safeguard": "Do not record names, personal contact details or clinical histories in this research workbook." It also says future collection needs a consent and privacy review and supervisor approval first. **No survey has been conducted**, so the site must not claim any patient input.

## Data-quality report

### Row counts vs START HERE

| Tab | Data rows read | START HERE claims | Kept in listings.json |
|---|---|---|---|
| Facilities and Gyms | 43 | 43 | 43 |
| Programs and 55plus | 41 | 41 | 41 |
| Walking and Trails | 16 | 15 | 15 |

**Skipped row:** Walking and Trails row 17 holds only the text `hamilton bike program` (lower case, every other cell blank). It looks like an unfinished note rather than a researched entry, and it makes the tab one row over the claimed 15. It is kept in `source/walking-and-trails.json` but left out of `listings.json`. Without it, the totals match the "99 entries" in ACCESS & FEEDBACK PLAN exactly.

### Duplicates and shared addresses

There are no duplicate names, and all 99 ids are unique. Seven addresses appear twice, mostly a program held inside a listed facility:

- 876 Cannon St E: Bernie Morelli Rec Centre and its VON SMART class
- 1152 Main St W: Dalewood Rec Centre and its VON SMART class
- 145 Magnolia Dr: Sir Allan MacNab Rec Centre and its VON SMART class
- 970 Paramount Dr: Valley Park Community Centre and VON SMART at Valley Park Library
- 10 Market St S, Dundas: Dundas Lions Memorial Community Centre and Dundas Seniors Club (the notes say the club is inside the centre)
- 300 Wilson St E, Ancaster: VON SMART and the Alzheimer Society, both at the Ancaster Library
- **163 Dundas St E, Waterdown:** Flamborough Seniors Centre *and* "VON SMART exercise - Waterdown - Hamilton Public Library". Worth checking: this may be a shared building or a copy-paste address.

Separately, the PACE row has no duplicate in the sheet, but `index.html` lists six PACE programs at the same Ivor Wynne Centre address (see below).

### Missing fields

- **No address:** none. However, 8 trails give a starting point rather than a street address (for example "Foot of Harbour Front Dr near Bay St N" or "Arbour Rd; Mohawk Rd E; or Wentworth St S"), so these will be hard to geocode.
- **No phone number:** 2 facilities with a blank phone (Crunch Fitness Downtown Hamilton, Crunch Fitness Upper Centennial). All 18 VON SMART rows say "Contact VON Hamilton via local service listing" instead of a number. Their `phone` is null and the text is kept in `extra["Phone / contact"]`. The trails tab has no phone column.
- All 23 City facilities share the general City line 905-546-3747, and so do 4 of the program rows.

### Alerts and closures

12 rows have `alert: true`, all facilities. The rule: the status mentions a closure, out of order or out of service, unavailable, a repair, an all-caps VERIFY, or "verify operation".

- **Closed:** Bennetto CC (temporarily closed, reopening TBC), Sir Winston Churchill RC (temporarily closed, reopening TBC), Jimmy Thompson Pool (closed until further notice, "do not suggest as active pool").
- **Partly closed:** Ancaster Aquatic Centre (warm pool closed since June 26, 2026).
- **One-day closure, now past:** Sir Wilfrid Laurier RC, Oct 22, 2026. Its alert can probably be cleared after rechecking.
- **Accessibility equipment down:** Dalewood (pool lift out of order), Norman Pinky Lewis (pool lift unavailable), Stoney Creek RC (aquatic wheelchair under repair), Westmount (Hoyer and sit-to-stand lifts out of service).
- **Existence uncertain:** Fit4Less Barton at Centennial (closure notice on its page), Crunch Waterdown (redevelopment reported), The Gym on Fennell (verify operation).

Not flagged, but worth a look:

- Crunch Upper Centennial ("Directory listing; confirm directly"; the notes say "call to confirm operation").
- Warden Park Seniors Club (notes say the chair exercise and VON SMART sessions are full).
- Eastmount CC ("programming uncertain").

The routine "Listed; contact to verify…" and "Trail listed; verify conditions…" statuses on most rows are boilerplate and were **not** treated as alerts. Otherwise every gym and trail would be flagged.

### Column headers differ between tabs

- Name: "Place / facility" vs "Program / host" vs "Outdoor place / route".
- Address: "Street address" vs "Venue address" vs "Starting point / address".
- Phone: "Phone" vs "Phone / contact". Trails have no phone column.
- Audience: "Typical eligibility" vs "Audience". Trails have no audience column.
- Activities: "Activities / amenities" vs "Activities / program" vs "Activity".
- Registration: "Registration / membership" vs "Participation / registration". Trails have no registration column.
- Only facilities have "Category", "Subtype" and "Source type" (the last two went into `extra`) and a separate "Access information" column.
- Only trails have "Route / length" and "Access / surface notes".
- Programs have no category or accessibility column. Their accessibility text comes from the semicolon-separated parts of "Research notes" that mention accessibility; it is still verbatim.
- The shared columns are Hamilton area, Municipality, Cost information, Status / alert, Primary source URL, Checked on and Research notes.

### How some fields were filled

- **`host`** is the text before the first " - " in the name, copied verbatim. Rows without " - " get null, so YMCAs, City centres and clubs have no host. For VON rows this gives the program name "VON SMART exercise", not an organisation name.
- **`cost`**:
  - "Free" and "Free entry; parking may have fees" became `free` (35 rows).
  - "City admission or program fees vary" became `varies` (23 rows).
  - Text starting "Membership…" or "Senior centre membership…" became `membership` (30 rows).
  - These were left null (11 rows): "Contact program for fees", every "conservation … may apply" wording, "Check conservation access / parking", and "Park use generally free…".
  - Rosedale Seniors Club is `membership`, but its notes say the living-well class is "listed free".
- **`municipality`** is "Hamilton (ON)" on all 99 rows, so it adds nothing. The town is in `area` or the address.
- **`checked_on`** is 2026-10-21 on every row, about 7 weeks old now. Sir Wilfrid Laurier's past closure and the Bennetto and Churchill "Fall 2026" reopening notes are already stale.

### Other odd things

- **Generic source URLs:**
  - 23 City facilities point to one City list page.
  - 5 unrelated programs (Glanbrook, McMaster PACE, Shalom Village, St Joseph's Villa, First Place) all use the same HNHB Healthline URL (`listServicesDetailed.aspx?id=10175`).
  - Anytime Fitness links to the chain's home page.
  - Three Crunch rows link to the generic Crunch locations page, and three others link to weekly class-schedule PDFs.
  - The Gym on Fennell links to a Google Maps search.
  - Pier 4 Park links to the City "event locations" page.
  - Confederation Beach Park (a City trail entry) cites the Conservation Hamilton list.
- **Subtype vs amenities:** four municipal rows have the subtype "Recreation centre / pool" but list no pool in their amenities (Ancaster Rotary, Bennetto, Dundas Lions, Winona).
- **Out-of-date schedules:** the VON SMART sites are "listed Feb 2026", and the Alzheimer Society classes use a January 2026 schedule ("confirm 2026 fall schedule").
- **Women-only club:** GoodLife Lime Ridge is women only.
- **Not open to everyone:** several program hosts are residences or institutions where public entry is unconfirmed (Shalom Village, St Joseph's Villa, Caroline Place, Amica Dundas, Seasons, Grandview, and others).
- **No accessible entrance:** The Gym on Fennell has "no wheelchair-accessible entrance" per a business listing.
- **Special characters:** some names and addresses use curly apostrophes (St Joseph’s, People’s Church, Van Wagner’s) and an en dash (133–145 Wilson St), kept as is. The ids remove accents and apostrophes, so Kanétskare becomes `kanetskare-recreation-centre`.
- **Coordinates:** none are given, so `lat` and `lng` are null on every row.

## Comparison with the 12 programs hard-coded in index.html

None of the 12 HTML programs appears in the sheet under its own program name. Ten share a host or venue with a sheet row. Two have no counterpart at all.

| index.html program (org) | In the sheet? |
|---|---|
| MacSeniors Exercise and Wellness (PACE, McMaster) | Host and venue only. The sheet has one generic row, "McMaster PACE - Physical Activity Centre of Excellence" (same Ivor Wynne Centre address; phone 905-525-9140 ext 27223; "Contact program for fees"). |
| McMaster Cardiac Rehabilitation (PACE) | Host and venue only (same PACE row) |
| MacWheelers (PACE) | Host and venue only (same PACE row) |
| MacMS-FITT (PACE) | Host and venue only (same PACE row) |
| MacWarriors (PACE) | Host and venue only (same PACE row) |
| MacPLAY (PACE with Hamilton Accessible Sports Council) | Host and venue only (same PACE row) |
| LiveWell CanWell (YMCA HBB) | Venue only: "Hamilton Downtown Family YMCA", 79 James St S (a facility row). There are no LiveWell programs in the sheet. |
| LiveWell Fit for Function (YMCA with HHS) | Venue only (same YMCA row) |
| LiveWell Low Back Pain Program (YMCA with McMaster) | Venue only (same YMCA row) |
| Fitness at the Park and Sackville drop-in (City of Hamilton) | Venue only: "Sackville Hill Seniors Recreation Centre", 780 Upper Wentworth St (a program row). The drop-in classes are not named in the sheet. |
| Seniors' Centre Without Walls (City, phone/Zoom) | **Only in the HTML** |
| Older Adult Virtual Fitness 55+ (City, Zoom) | **Only in the HTML.** The sheet only cites the City 55+ programs page as a source. |

The HTML states facts the sheet does not support or contradicts:

- **Coordinates:** the HTML has coordinates.
- **Accessibility:** it marks all 12 programs `accessible:true`, which the sheet never confirms.
- **Cost:** PACE MacSeniors is `cost:"paid"` (the sheet says "Contact program for fees"), and Sackville is `cost:"free"` (the sheet's Sackville row says "Membership / program fees vary").
- **Phone:** the City programs use 905-546-2424, while the sheet uses 905-546-3747 for City sites.
- **Eligibility and referral:** it gives detailed eligibility and referral rules that the sheet does not contain.

The two online programs (Seniors' Centre Without Walls and Older Adult Virtual Fitness) have no physical address, so the sheet's location-based tabs would never include them.
