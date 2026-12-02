# taletellers-site

> **Live site since 12 Nov 2026: "One book, two chapters".** Pages: `index.html` (Chapter I Websites, Chapter II
> Worlds), `work.html` (case studies), `privacy.html`, `404.html`. `site.js` adds the reveals; the pages work
> without it. Fonts are self-hosted in `fonts/` (Alegreya, Alegreya Sans). Logo (18 Nov 2026): day
> logo A1 "Double T" for the web side: `images/logo-day-lockup.svg` (blue, paper headers),
> `images/logo-day-lockup-cream.svg` (home page's night header), `images/logo-day-mark-cream.svg` (the cover),
> `favicon.svg` (the source for `favicon.ico` and `apple-touch-icon.png`), `images/og-card.png` (share image), and the
> inline mark in `404.html`. The night pixel book `images/logo-mark.svg` (v4) is Chapter II's mark, with its glinting stars.
> Masters: `Documents/TaleTellers/brand/logo/rebrand-20261116/day-A1-*.svg`. Credits: `IMAGE_CREDITS.md`. Older notes below describe the
> previous site.
>
> **27 November 2026 audit.** In reduced motion, the chapter page and ink change colour together while the stars fade.
> See [the audit](docs/reviews/AUDIT_CODEX_20261127.md) for fixes and verification.

## Historical design notes

> **Motion preview (branch `effects-preview-20261112`, not live).** `effects.js` (home page only, deferred, about
> 3.9 KB gzipped) and the "Effects" part of `styles.css` add: drifting and twinkling stars and a glinting logo on
> the cover, a phone that plays a 10-second loop of the Province demo, a page turn into Chapter II's night sky,
> count-up download figures, and tilting cards with pixel sparkles. Rules the check enforces: every
> `@keyframes` and every looping animation sits inside `@media (prefers-reduced-motion: no-preference)`, loops only
> run on `.is-live` (on screen), and the "Pause motion" button (`.motion-toggle`) stops them. The page turn and the
> parallax are CSS scroll-driven animations inside `@supports (animation-timeline: view())`; other browsers get the
> plain page.
>
> **Motion tweaks (branch `effects-tweaks-20261112`, 12 Nov 2026, not live).** The page turn's runway is one screen
> plus `--turn-run` (36lvh; it was 75svh) and the stage's `perspective` is 200vw (it was 320vw). The leaf carries a
> shade and a sheen (`.chapter-page::after` and `::before`) and throws a shadow on what lies beneath (`.turn-cast`);
> all three are still gradients that only fade and slide. Chapter II is pulled up under the stage, so its heading is
> uncovered by the turn, with `--turn-breath` of sky above it. The `page-turn` angles belong to that perspective:
> they keep the page's edge crossing the screen at an even pace, so work them out again if the perspective changes.
> The hero's "The app" screen plays the same `.phone-loop` as the "app, with notifications" plate, cut to the hero's
> frame; the check fails a `.phone-loop` without `data-live`.
>
> **Content round (same branch, 12 Nov 2026, not live).** Cover line: "A Scottish creative studio building websites,
> apps and video game mods." Two showcases only: the Provincial Grand Lodge of Linlithgowshire (a concept demo) and,
> since 2 Dec 2026, William Anderson & Sons (the live client site, replacing AB2000); the "Coming soon" slot stays. Services: no price list and no
> plans (John, 16 Nov 2026). The old pricing section is one short block, "We create websites for large businesses,
> small businesses and organisations", with a "Get in touch" button to the contact section; it keeps the id `pricing`
> so older links still work, and the nav calls it "Services" (branch only; awaiting John's approval before publication).
>
> **Book round (branch `pricing-app-optional-20261112`, 12 Nov 2026, not live).** This replaces what the two motion
> notes above say about the page turn and the cover's stars.
> 1. In one column (up to 62rem wide) every picture sits below its heading and text; the HTML order is unchanged
>    (`order` in `styles.css`).
> 2. The page turn is a real leaf: the bottom outer corner lifts, the fold travels across and the back of the paper
>    shows. It is still CSS only, on the scroll timeline, inside `@supports (animation-timeline: view())`:
>    `.turn-clip` (a rotated clip whose edge is the fold), `.turn-flat` (the opposite move, so the page stays put),
>    `.turn-flap` (the page mirrored in the fold) and `.turn-cast` (the shadow beneath). The three `turn-*`
>    keyframe sets must keep identical stops. How and why: `docs/PAGE_TURN_REFERENCES.md`. The runway
>    (`--turn-run`) is now 50lvh.
> 3. Chapter II's lead has no drop cap. Chapter I's is exactly two lines deep.
> 4. The cover's sky has three layers that move 12, 24 and 40 px (`data-drift`): with the mouse anywhere over the
>    night header and the cover, or with an Android phone's tilt (about 9 degrees is the full lean; https only). A
>    phone that reports no tilt gets `.fx-ambient`, a slow CSS drift. "Pause motion" stops all three. Never use
>    `DeviceOrientationEvent.requestPermission` to detect an iPhone: Chrome has that function too.
>
> **Gentle round (branch `gentle-dawn-20261112`, 12 Nov 2026, not live).**
> 1. `prefers-reduced-motion: reduce` gets a gentle version, not a bare one: "The gentle version", the last block of
>    `styles.css`. Reveals are 260 ms fades, hover only changes colour, and the page turn is a 400 ms fade from the
>    paper chapter page into night: `effects.js` sets `.is-night` on `.chapter-turn` once the word "Worlds" is above
>    45% of the screen and takes it off on the way back up. Nothing moves or loops, so "Pause motion" stays hidden.
>    `site.js` now sets `.js` and the reveal classes for everyone; the stylesheet decides what they do.
> 2. The check has a fourth motion rule: inside a `prefers-reduced-motion: reduce` block there is no animation, and
>    a transition may only name opacity or a colour.
> 3. `.dawn`, between `.worlds` and `.contact` on the home page: a gradient from the night's colour to see-through
>    over the page's own paper, with stars that thin out. Its height is in `svh`, so it never changes. Hidden in
>    print and in forced colours.

Our main page for TaleTellers.co.uk - the website of TaleTellers Ltd, a Scottish creative studio that builds
websites and apps and makes video game mods.

GitHub Pages serves the static HTML, CSS, self-hosted fonts and optional JavaScript. There is no build step,
and the site uses no external fonts, CDNs, trackers or analytics. `CNAME` sets the custom domain.

## Files

| File | Purpose |
| --- | --- |
| `index.html`, `work.html` | The two chapters and the concept-demo case studies |
| `styles.css` | Shared paper and night styles, responsive layout and reduced motion |
| `site.js`, `effects.js` | Optional reveals and home-page effects |
| `privacy.html` | Cookies, analytics, motion preference, GitHub Pages logs, website, app and forms clients, and contact |
| `404.html` | Uses the site's root-relative stylesheet and a hashed inline fallback layout |
| `favicon.svg` | Site icon |
| `CNAME` | Custom domain for GitHub Pages - leave alone |
| `robots.txt`, `sitemap.xml` | Search discovery for the public pages (404 excluded) |
| `scripts/check_site.py`, `scripts/check_site.cjs`, `scripts/check_layout.cjs` | Offline source, motion and browser regression checks |

## Preview locally

Run a local server from this folder to preview the pages with their Content Security Policy in effect.

```
python -m http.server 8000
```

then visit http://localhost:8000/ (and http://localhost:8000/404.html for the error page).
The 404 page's "Back" button links to `/`, which only goes home when served from the site root.

## Check locally

The offline checks use the Python and Node.js standard libraries. The Node.js check also runs a headless
browser for phone layouts and keyboard focus. Use Node.js 22 or newer and an installed Edge, Chrome or Chromium.
Set `CHROME_BIN` to the browser executable if the checker cannot find it.
Inside an existing sandbox that prevents Chromium from starting, pass `--no-sandbox` to the Node.js
check. It serves the checkout on loopback with a fresh browser profile.

```
python scripts/check_site.py
node scripts/check_site.cjs
```

Each page declares a Content Security Policy and a no-referrer policy. The 404 allows same-origin CSS
and its hashed inline layout. If the inline CSS changes, recalculate its SHA-256 hash over the exact text
between `<style>` and `</style>` (including whitespace, with HTML line endings normalised to LF) and update
the CSP meta tag. The Python checker detects a stale hash.

GitHub Pages cannot apply custom response headers from a repository `_headers` file.

## Historical launch checklist

These notes predate the current site. See the November audit for remaining owner decisions and checks.

Placeholders are marked with `TODO` in the HTML (visible ones use a dashed amber `.todo` box, so they are
hard to miss). Search for `TODO` to find them all.

- Contact email (index.html, Contact section).
- Social / community links: Discord, YouTube, X/Bluesky, CurseForge profile - only real ones.
- Footer legal details: Company No., place of registration (Scotland or England & Wales), registered office address.
  UK companies must show these on their website.
- Verify the Hyguns CurseForge URL (`https://www.curseforge.com/hytale/mods/hyguns`).
- Download links for All Stone To Tools and All Wools To String.
- One-line descriptions for All Stone To Tools and All Wools To String; download count for All Wools To String.
- Download figures verified on CurseForge 16 Oct 2026: Hyguns 87.1K, Hyguns Plugin 65.1K, All Stone To Tools 188.9K, All Slabs To Blocks 80.8K, All Wools To String 3.1K (combined 425K+). Update them now and then.
- `og:image`: add a 1200x630 PNG and an absolute `og:image` URL (commented out in `<head>`); then switch
  `twitter:card` to `summary_large_image`.
- Optional: team/founder photo and short bio (About section).
- Update the copyright year when needed (it is static text, no JavaScript).
