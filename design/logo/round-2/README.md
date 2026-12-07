# Exercise Hub logo options, round 2

Round one (the folders one level up) was competent but safe: two-tone wordmarks and small geometric marks. This round starts from Hamilton and from what the directory is for, and keeps every option flat, in the site's own colours, and readable at 16px.

Open `options.html` in a browser to compare the six options on white, on the page colour (#F8F4F2) and on espresso (#3A2A26), at nav size (34px), large, as real 16px and 32px favicons (also blown up 4x so the pixels show), and in mocks of the site's laptop and phone headers. The page also shows the concepts that were cut, and the contrast check. `options-1.png` (options 01 to 04) and `options-2.png` (options 05 and 06, the header mocks, the sketches and the contrast table) are screenshots of that page at 1280px wide, at 2x. `header-mocks-375.png` shows all six in the site's 375px phone header, at 2x.

Every letter and mark is an outlined shape, drawn in SVG by hand or converted from the font with opentype.js, so the files need no fonts installed. No stock icons or icon fonts.

## The six options

| # | Folder | Idea | Type | Licence | Colours |
|---|--------|------|------|---------|---------|
| 01 | `01-falls/` | **Falls.** Hamilton has more than a hundred waterfalls. Water pours over the brow and is cut out of the rock, and the gap it leaves is a lowercase h. A mark built from negative space. | Instrument Sans 600 | SIL OFL 1.1 | espresso #3A2A26, white #FFFFFF; blush #F6C9C0 reversed |
| 02 | `02-landing/` | **Landing.** The stairs up the escarpment, cut into the Mountain, with one long landing halfway: you can stop and rest on the way up. The stairs are also a negative-space cut. | Familjen Grotesk 600 | SIL OFL 1.1 | sage-ink #3B603A, espresso #3A2A26; sage #DDE7D8 and white reversed |
| 03 | `03-h-beam/` | **H-beam.** A rolled steel section, the kind Hamilton made for a century. A wide-flange beam is called an H-beam because that is its shape. The flanges taper toward the tips as on a real rolled section, which is what makes it read as steel and not just an H. The bold, confident option. | Schibsted Grotesk 800 | SIL OFL 1.1 | blush-deep #8B3C4B, espresso #3A2A26; blush and white reversed |
| 04 | `04-climb/` | **Climb.** Custom monoline lettering drawn for this option, no font. Every e has a bar that climbs left to right, and in "hub" the three letters share their stems: the hub is where things join. The custom-lettered option. | Drawn by hand | none needed | espresso #3A2A26; white reversed; blush e in the icon |
| 05 | `05-noodles/` | **Noodles.** "hub" drawn as three pool noodles, in the directory's own category colours (sage, sky and coral). Aquafit is how many people start moving again. The icon is one h bent from three noodles. The playful option. | Gabarito 800 for "exercise"; "hub" drawn by hand | SIL OFL 1.1 | sage-ink #3B603A, sky-ink #2F5670, coral-ink #8B3E22, espresso; sage #DDE7D8, sky #D9E3EB, coral #F7D2C6 reversed; icon tile page #F8F4F2 |
| 06 | `06-brow/` | **Brow.** A warm serif wordmark whose H crossbar steps up like the escarpment: the lower city on the left, the Mountain on the right. The H is redrawn from Young Serif's own H. | Young Serif 400, H redrawn | SIL OFL 1.1 | espresso #3A2A26; white reversed; blush H in the icon |

Hamilton references: 01 (waterfalls), 02 (the escarpment stairs), 03 (steel), 06 (the Mountain's brow). All colours come from `public/css/app.css`; no new colour was added, so no bolder accent is proposed this round.

The fonts were installed from npm (`@fontsource/instrument-sans`, `@fontsource/familjen-grotesk`, `@fontsource/schibsted-grotesk`, `@fontsource/gabarito`, `@fontsource/young-serif`) in a scratch folder, not in this repo, and outlined. All are under the SIL Open Font License 1.1, which allows use in logos; the outlined SVGs contain no font files. The comparison page embeds Figtree (SIL OFL 1.1, the site's font) only for its own labels.

## Files in each folder

- `logo.svg`: the horizontal logo for light backgrounds (white or #F8F4F2), transparent background.
- `logo-reversed.svg`: the same for espresso, transparent background.
- `logo-compact.svg`: the phone header version. Only 03 has a different one (the name on two lines beside the beam, with `logo-compact-reversed.svg` for espresso); the other five already fit a 375px phone header at 34px tall, so their compact file is the same as `logo.svg`.
- `icon.svg`: the square favicon and app mark, on a rounded tile.
- `icon-32.png`: the favicon for browsers that don't take an SVG favicon, rendered from `icon.svg`.
- `icon-180.png`: the Apple touch icon (the home-screen icon on iPhone). Same artwork as `icon.svg`, but on a square tile without rounded corners, because iOS rounds the corners itself and fills see-through corners with black.

Options 04 and 06 are lettering only, with no symbol, so their SVGs include some empty space above and below the letters. That way they drop into the site's fixed logo height (42px on laptops, 34px on phones) and their letters come out the same size as the other options' letters, with no CSS change.

## Phone and laptop headers

All six fit the phone header (375px wide, 14px padding, logo 34px tall, the "Suggest a program" pill on the right) with room to spare; the tightest is 01 Falls, with 32px between the logo and the pill. This was measured in the browser, not estimated. In the laptop header (64px white bar, logo 42px tall) every option uses its normal `logo.svg`.

## Contrast (WCAG AA)

Checked with a script (the WCAG 2 relative-luminance formula). Letters need 4.5:1 and marks need 3:1. Every pairing passes, and every one also clears 4.5:1, so all would pass even as small text.

| Option | Colour | Used for | On white | On #F8F4F2 | On #3A2A26 (or tile) | Needs | AA |
|---|---|---|---|---|---|---|---|
| 01 Falls | espresso #3A2A26 | letters and rock | 13.64:1 | 12.48:1 |  | 4.5:1 | Pass |
| 01 Falls | white #FFFFFF | letters reversed; water in icon |  |  | 13.64:1 | 4.5:1 | Pass |
| 01 Falls | blush #F6C9C0 | rock reversed |  |  | 9.12:1 | 3:1 | Pass |
| 02 Landing | espresso #3A2A26 | letters | 13.64:1 | 12.48:1 |  | 4.5:1 | Pass |
| 02 Landing | sage-ink #3B603A | the Mountain | 7.19:1 | 6.58:1 |  | 3:1 | Pass |
| 02 Landing | white #FFFFFF | letters reversed |  |  | 13.64:1 | 4.5:1 | Pass |
| 02 Landing | sage #DDE7D8 | the Mountain reversed |  |  | 10.72:1 | 3:1 | Pass |
| 02 Landing | white #FFFFFF | stairs in icon |  |  | 7.19:1 on sage-ink | 3:1 | Pass |
| 03 H-beam | espresso #3A2A26 | letters | 13.64:1 | 12.48:1 |  | 4.5:1 | Pass |
| 03 H-beam | blush-deep #8B3C4B | beam | 7.38:1 | 6.75:1 |  | 3:1 | Pass |
| 03 H-beam | white #FFFFFF | letters reversed |  |  | 13.64:1 | 4.5:1 | Pass |
| 03 H-beam | blush #F6C9C0 | beam reversed and in icon |  |  | 9.12:1 | 3:1 | Pass |
| 04 Climb | espresso #3A2A26 | letters | 13.64:1 | 12.48:1 |  | 4.5:1 | Pass |
| 04 Climb | white #FFFFFF | letters reversed |  |  | 13.64:1 | 4.5:1 | Pass |
| 04 Climb | blush #F6C9C0 | icon e |  |  | 9.12:1 | 3:1 | Pass |
| 05 Noodles | espresso #3A2A26 | "exercise" | 13.64:1 | 12.48:1 |  | 4.5:1 | Pass |
| 05 Noodles | sage-ink #3B603A | h | 7.19:1 | 6.58:1 |  | 4.5:1 | Pass |
| 05 Noodles | sky-ink #2F5670 | u | 7.82:1 | 7.15:1 |  | 4.5:1 | Pass |
| 05 Noodles | coral-ink #8B3E22 | b | 7.47:1 | 6.84:1 |  | 4.5:1 | Pass |
| 05 Noodles | white #FFFFFF | "exercise" reversed |  |  | 13.64:1 | 4.5:1 | Pass |
| 05 Noodles | sage #DDE7D8 | h reversed |  |  | 10.72:1 | 4.5:1 | Pass |
| 05 Noodles | sky #D9E3EB | u reversed |  |  | 10.49:1 | 4.5:1 | Pass |
| 05 Noodles | coral #F7D2C6 | b reversed |  |  | 9.74:1 | 4.5:1 | Pass |
| 06 Brow | espresso #3A2A26 | letters | 13.64:1 | 12.48:1 |  | 4.5:1 | Pass |
| 06 Brow | white #FFFFFF | letters reversed |  |  | 13.64:1 | 4.5:1 | Pass |
| 06 Brow | blush #F6C9C0 | icon H |  |  | 9.12:1 | 3:1 | Pass |

Note on the reversed versions: blush-deep (#8B3C4B) and the category inks are too dark on espresso, so the reversed files swap them for blush and the soft tints, as in round one.

## My top two

1. **02 Landing.** The idea belongs to Hamilton and to these visitors at once: the escarpment stairs are where the city already goes to exercise, and the long landing says you can stop and rest, which is the right promise for someone with heart disease, MS or sore knees. It reads as stairs at 32px and still as a green stepped tile at 16px, the sage-green comes straight from the site's category colours, and the wordmark is plain and easy to read.
2. **06 Brow.** The warmest and most legible of the six, and the one that would age best. A friendly serif suits older readers and sits well next to the site's Figtree, and the stepped H is a quiet discovery rather than a gimmick: you see the Mountain once someone points it out. The serif H also makes a strong favicon.

Runner-up: **01 Falls** is the cleverest (the h made of falling water), but people who miss the waterfall may see only a letter in a box.

## Concepts that were cut

Eighteen concepts were sketched first and looked at rendered (see "Sketches that were cut" in `options.html`): a solid stairs profile and climbing index tabs (both read as bar charts), a Bruce Trail double blaze (a pause button), stepping stones (bubbles), "hub" as one wave (reads "hb"), pool-lane E (the menu icon), a bay roundel (every parks badge), a hub wheel (bike shop or settings gear), a bench (a table), a door E, a stair arrow (a growth chart), a speech-bubble H (a chat app or hospital sign), ribbon falls (a comb), a stepped e (a no-entry sign), a rivet E (a dot-matrix display) and a jagged Mountain H (too many steps). The falls, stairs and Mountain ideas were reworked into options 01, 02 and 06.

## How this round was made

- **unslop:** set the direction from the product before drawing: who it is for (older adults and people living with chronic illness, in Hamilton), the character (steady, neighbourly, quietly hopeful), and the world (the escarpment, its stairs and falls, the bay, steel). Its logo rules (no gradient, glow or sparkle tile; one flat colour per idea) held throughout.
- **design-taste-frontend:** its "competitor test" (would this idea still work for a gym chain in another city?) cut most generic sketches; its house rules shaped the comparison page (no eyebrows, no monospace, no gradients).
- **frontend-design** and **minimalist-ui:** one bold idea per option, kept flat and restrained; the site's palette overrides minimalist-ui's own.
- **emil-design-eng:** craft details, such as matching the beam's root fillets to a real rolled section, optical sizing of each icon in its tile, and checking every mark at its true pixel size.
- **impeccable:** a critique pass on the rendered screenshots (fixed: a beam that read as a plain H, a noodle favicon that was unreadable at 16px, wordmarks that were oversized in the headers, a clipped favicon column and a laptop mock that overflowed), and its detector on `options.html`. The detector's only finding is the cream page background, which is the site's own #F8F4F2 and has to be shown, so it stays.
- ui-ux-pro-max and design-mobile-apps were not used.

## How to swap a chosen logo into the site

The steps from round one's README still apply: copy the chosen folder's `logo.svg`, `icon.svg`, `icon-32.png` and `icon-180.png` into `public/img/`, point the header `<img>` and the favicon links in `public/index.html` at them (use the last two numbers of the `viewBox` in `logo.svg` for the `width` and `height` attributes), and keep the CSS heights as they are. For option 03 on phones, add a second `<img>` with `logo-compact.svg` that shows only below 720px, or use a `<picture>` element with a media query.
