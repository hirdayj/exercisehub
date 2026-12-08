# Exercise Hub logo options

**Chosen (December 2026): option 01, the Geist wordmark.** It is in `public/img/` (`logo.svg`, `icon.svg`, `icon-32.png`, `icon-180.png`). The other options, and the second round in `round-2/`, are kept for reference.

Open `options.html` in a browser to compare every option on white, on the page colour (#F8F4F2) and on espresso (#3A2A26), at nav size, large, as a 16px and 32px favicon, and in a mock of the site header. `options.png` is a screenshot of that page at 1280px wide, and `header-mocks-375.png` shows each logo in the header on a 375px-wide phone.

All letters are converted to outlined shapes, so the SVGs look the same on every device and don't need the fonts installed. All marks are drawn from simple geometry; none use stock icons.

| # | Folder | Idea | Font | Licence |
|---|--------|------|------|---------|
| 01 | `01-geist-wordmark/` | "ExerciseHub" built like Fieldnote: "Exercise" in espresso, "Hub" in blush-deep. Icon: "Eh". | Geist 600, -0.02em | SIL OFL 1.1 |
| 02 | `02-figtree-wordmark/` | The same in the site font, with a space. Icon: "EH". | Figtree 700, -0.01em | SIL OFL 1.1 |
| 03 | `03-lowercase-wordmark/` | "exercisehub" in lowercase, friendlier. Icon: "eh". | Geist 600, -0.02em | SIL OFL 1.1 |
| 04 | `04-path/` | A path narrowing into the distance, toward a dot. | Figtree 700 | SIL OFL 1.1 |
| 05 | `05-stride/` | A figure mid-step: a head and one arc (also a doorway). | Figtree 700 | SIL OFL 1.1 |
| 06 | `06-eh-ligature/` | A drawn "e" and "h" that share one stroke. | Geist 600 | SIL OFL 1.1 |
| 07 | `07-lap/` | A loop with someone on it: a lap of the park, pool or track. | Figtree 700 | SIL OFL 1.1 |
| 08 | `08-pulse-path/` | One heartbeat that settles into a gentle walking curve. | Geist 600 | SIL OFL 1.1 |

Each folder has:

- `logo.svg`: the horizontal logo for light backgrounds (white or #F8F4F2).
- `logo-reversed.svg`: the same for the espresso background. It has a transparent background.
- `icon.svg`: the square app and favicon mark (a rounded espresso tile).
- `icon-32.png`: the favicon for browsers that don't take an SVG favicon.
- `icon-180.png`: the Apple touch icon (the home-screen icon on iPhone). It is the same mark on a square tile without rounded corners, because iOS rounds the corners itself.

## Colours and contrast

Only site colours from `public/css/app.css` are used.

| Use | Colour | On white | On #F8F4F2 | On #3A2A26 |
|-----|--------|----------|------------|------------|
| Main letters and marks (light) | espresso #3A2A26 | 13.64:1 | 12.48:1 | |
| Accent (light) | blush-deep #8B3C4B | 7.38:1 | 6.75:1 | |
| Main letters, reversed, and icon mark | white #FFFFFF | | | 13.64:1 |
| Accent, reversed, and icon accent | blush #F6C9C0 | | | 9.12:1 |

Every pair clears WCAG AA for small text (4.5:1), so they also clear the 3:1 needed for logos and large text. Blush-deep on espresso is only 1.85:1, so the reversed versions swap it for blush.

## How to swap the chosen logo into the site

1. Copy the chosen option's files into `public/img/`, for example `logo.svg`, `icon.svg`, `icon-32.png` and `icon-180.png` (rename them if you prefer, such as `favicon.svg`).
2. In `public/index.html`, change the header image (it is currently `<img class="logo" alt="Exercise Hub" src="/img/logo.png" width="170" height="96">`) to:

   ```html
   <img class="logo" alt="Exercise Hub" src="/img/logo.svg" width="229" height="48">
   ```

   Use the width and height from the first line of the chosen `logo.svg` (the last two numbers of its `viewBox`). They only set the shape, so the page doesn't jump while the logo loads; the CSS sets the real size.
3. The CSS can stay as it is: `.mark .logo{height:42px}` on laptops and `34px` on phones (the rule inside `@media (max-width:720px)` in `public/css/app.css`). All the options are designed with the same height, so either size works for every option.
4. Replace the favicon. It is currently `<link rel="icon" type="image/png" href="/img/logo.png">` in the `<head>` of `public/index.html`. Use:

   ```html
   <link rel="icon" href="/img/icon.svg" type="image/svg+xml">
   <link rel="icon" href="/img/icon-32.png" type="image/png" sizes="32x32">
   <link rel="apple-touch-icon" href="/img/icon-180.png">
   ```

5. Do the same in any other HTML page that has the old logo or favicon (search the `public/` folder for `logo.png`), then remove `public/img/logo.png` once nothing uses it.
6. If a reversed logo is ever needed on espresso (a footer, say), use `logo-reversed.svg`.
