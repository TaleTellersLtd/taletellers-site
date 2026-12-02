# Image credits

## Paper texture (licensed, credited in the footers of Home, Work and Privacy)

| File | What it is | Author | Licence | Source |
| --- | --- | --- | --- | --- |
| `images/parchment.webp` | "Paper 006", a photographed, seamless paper texture (1K colour map). Converted to greyscale, tinted to the parchment colour `#F1E4C6`, scaled to 768 px and saved as WebP (36 KB). Tiled at 512 px as the page background. | ambientCG (Lennart Demes) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | [ambientcg.com/a/Paper006](https://ambientcg.com/a/Paper006) |

CC0 needs no credit; the footer credits it anyway.

## Our own screenshots and artwork

- `images/pgl-*.webp`: screenshots of TaleTellers' own Provincial Grand Lodge of Linlithgowshire concept demo
  (12 Nov 2026).
- `images/wanderson-*.webp`: screenshots of the live William Anderson & Sons website, built by TaleTellers
  (see the next section for the photographs inside them).
- The `*-720.webp` desktop and `*-240.webp` phone variants are resized from the corresponding screenshots above and carry the same credits.
- `images/admin-*.webp`: screenshots of the TaleTellers admin panel (12 Nov 2026), run locally with the Provincial
  Grand Lodge of Linlithgowshire concept demo's sample content and signed in as John Willis (director, named on
  Companies House). The Photos screen's three thumbnails (the Forth Bridge, Hopetoun House, an old county map) are the
  Province's own photos from its current website, as used in the PGL demo; none shows a person.
  The unused history screenshot is archived under `docs/_archive/`, which GitHub Pages' Jekyll build excludes.
- `images/hyguns-logo.png`: the HyGuns logo.
- `images/mod-stone.png`, `images/mod-wool.png`, `images/mod-slabs.png`: the project logos of our own Minecraft mods
  as shown on their CurseForge pages (All Stone To Tools, All Wools To String, All Slabs To Blocks), downloaded
  12 Nov 2026 from `media.forgecdn.net`, unaltered, 256 x 256. They show Minecraft items (a stone pickaxe, string, a
  cobblestone slab), which are Mojang's artwork: John to confirm he is happy using them on the company site.
- The TaleTellers A1 “Double T” is used in `images/logo-day-lockup.svg` (blue, paper headers),
  `images/logo-day-lockup-cream.svg` (cream, home header), `images/logo-day-mark-cream.svg` (cover),
  `favicon.svg` (cream on navy, also the source for the browser and touch icon variants), `images/og-card.png`
  (share image), and the inline mark on `404.html`. The masters are `brand/logo/rebrand-20261116/day-A1-*.svg`.
- `images/logo-mark.svg` is the night pixel book used in Chapter II (`brand/logo/rebrand-20261112/logo_v4.svg`).
- The moon and stars at the top of Chapter II are the sky pieces of the old live site's hero SVG, reused unchanged
  at John's request. The motion preview (12 Nov 2026) uses the same SVG a second time, under the turning page. The
  extra stars, the logo's glints and the card sparkles are small CSS squares, not drawings. Anything that loops only
  runs when the visitor allows motion, and "Pause motion" stops it (`scripts/check_site.py` checks both).

### The William Anderson & Sons screenshots (2 Dec 2026)

Taken headless from <https://www.andersonprinters.com/> (the live site TaleTellers built and hosts for the firm) on
2 Dec 2026 at device pixel ratio 2 with reduced motion, scaled down and saved as WebP. The firm agreed that TaleTellers
may show the site on its own website (launch questions, Q36, answered 25 Nov 2026). No person or face is in any frame.

| File | What it is | Photographs visible in it |
| --- | --- | --- |
| `images/wanderson-desktop.webp` | The home page at 1440 x 900. Used in the home page case study and under the address bar in "Hosting, on your own domain". | The ring of the firm's own photographs of its printed work around the headline. |
| `images/wanderson-phone.webp` | The home page at 390 x 844, saved at 520 x 1125. | Eight of the same photographs. |
| `images/wanderson-desktop-tall.webp` | The Our Services page at 1200 x 1650. Used on `work.html`. | Photographs of finished work in the Print section. |

**Credit: "Photographs: William Anderson & Sons."** Every photograph in these frames is the firm's own, carried
across from its previous website with its agreement. They are credited on this site in the `work.html` caption and in
the footer of `index.html`.

The AB2000 concept demo screenshots were removed on 2 Dec 2026 (John: AB2000 may not go ahead); they are in the git
history before that date.

### The phone loop in "The app, with notifications" (motion preview, 12 Nov 2026)

Real screenshots of our own Provincial Grand Lodge concept demo, sample data, no faces or portraits in any frame.

| File | What it is | Source |
| --- | --- | --- |
| `images/pgl-phone.webp` | The Province's home screen at phone width. Already on the site; now also the loop's first frame and its still. | As before (12 Nov 2026 screenshot). |
| `images/pgl-app-meeting.webp` | "Next meetings" of Lodge St John Crofthead No. 374 at 375 x 812, saved as WebP (34 KB). The loop's last frame. | `Documents/TaleTellers/website-notes/readiness-20261109/previews/pgl-fix-20261112/final-374-375-scrolled.png` |
| `images/pgl-crest.webp` | The Province's crest, 72 x 72 (3 KB), for the reminder card. | Cropped from `images/pgl-phone.webp` (104 x 104 px at 25, 123). |

The reminder card itself is HTML and CSS, with the demo's own sample meeting as its text.

## Fonts (self-hosted in `fonts/`)

- Alegreya (variable, roman and italic), SIL Open Font License 1.1: `fonts/OFL-Alegreya.txt`. From Fontsource.
- Alegreya Sans (400, 400 italic, 500, 700), SIL Open Font License 1.1: `fonts/OFL-AlegreyaSans.txt`. From Fontsource.
