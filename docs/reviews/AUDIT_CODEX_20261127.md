# TaleTellers site audit · 27 November 2026

Reviewed `index.html`, `work.html`, `privacy.html`, `404.html`, `styles.css`, `site.js`, `effects.js`, the image credits, and the discovery files. Line numbers in the findings refer to the original checkout (`a7754d8`). P1 means broken, misleading or inaccessible. P2 means a clear usability or presentation problem. P3 means polish.

## Findings

| ID | Severity | Evidence and impact | Fix and status |
| --- | --- | --- | --- |
| A1 | P1 | `work.html:21`, `privacy.html:21`. “Skip to content” leaves the current page and lands on the homepage. | **FIXED.** Use the current page’s main landmark and allow it to receive fragment focus. |
| A2 | P1 | `styles.css:696`, `styles.css:1406`, `site.js:30`. A Tab or fragment jump can land on content while its reveal is fully transparent. The skip link’s green outline is also hard to see against the dark home header. | **FIXED.** Show focused and targeted content immediately and use an inset, high-contrast outline on the skip link. |
| A3 | P1 | `styles.css:1418–1427`. Reduced-motion chapter text changes colour halfway through a separate background fade. Dark ink and cream can both have poor contrast with the intermediate background. | **FIXED.** Switch the paper/night surface and its text colours together. Keep a fade on the decorative stars. |
| A4 | P2 | `effects.js:167–185,192–203`. A shooting star already in flight keeps moving when motion is paused or the system preference changes. A count-up also keeps ticking after the Pause motion button is used. | **FIXED.** Cancel the shooting animation and settle active JS effects when switching motion off. |
| A5 | P2 | `styles.css:756–758`, `index.html:43–51`, `work.html:30–38`, `privacy.html:30–38`. At 320–768 px “Email us” is visually in the first row and keyboard users reach it after the second row. | **FIXED.** Each layout exposes one email link in the correct position in its tab order. |
| A6 | P2 | `styles.css:328,763,780`, `index.html:103`. At 320 px the second half of the intended two-line hero wraps onto a third line. | **FIXED.** Scale the display heading down at phone widths and allow wrapping at higher zoom. |
| A7 | P2 | `work.html:120`, `styles.css:613,628,644`. Chrome measured “Our services” at 91.5×19 px, “Home” at 39.1×44 px, the project directory at 43.2 px high and the contact address at 41 px high at 320 px. | **FIXED.** Give stand-alone actions a minimum 44×44 px target and keep prose links inline. |
| A8 | P2 | `styles.css:245,800–805,882–897`, `images/logo-day-lockup-cream.svg:1`. Forced colours can leave the cream logo on a light Canvas and erase the outline button’s box shadow. The cover can clip the Pause motion ring against its lower edge. | **FIXED.** Retain the logo backdrop, let the system set the page colours without the paper texture, draw a system-colour button border and inset the pause outline. |
| A9 | P2 | `404.html:16–68`. This checkout already has a parchment 404 and the current mark. Its isolated copy of typography, texture and CTA styles can diverge from the current site. | **FIXED.** Use the shared stylesheet from the site root and keep a small hashed inline layout and fallback for the error route. |
| A10 | P3 | `index.html:386–389`. The HyGuns image repeats the name in the adjacent heading. | **FIXED.** Mark the redundant logo decorative with empty alt text. |
| PERF1 | P2 | `index.html:17,120,128–141`, `work.html:17,73`, `privacy.html:17`. The reveal script blocks HTML parsing on all three pages and does nothing visible on Privacy. The landing page also prioritises the desktop screenshot below the cover and eagerly loads other offscreen shots. | **FIXED.** Defer the reveal, omit it from Privacy, and lazy-load secondary screenshots. Keep the first home screenshot eager at normal priority. |
| PERF2 | P2 | `index.html:120,162,181,224,269`, `work.html:73,98`. The browser can receive desktop screenshots 1,200–1,440 px wide for columns as narrow as about 230 px. The AB2000 desktop WebPs weigh 182,738 and 205,948 bytes. | **FIXED.** Offer 720 px versions of the existing screenshots and retain the full images for large or high-density displays. |
| C1 | P2 | `index.html:153–154`, `work.html:50,90–93`. The concept notices identify both sites as demos, but “complete, working” and descriptions of enquiry/application forms leave submission behaviour unclear. | **FIXED.** Explain beside the demo notices that demo forms send no messages. |
| C2 | P3 | `privacy.html:54`, `effects.js:22,244`. The notice says the site sets no cookies and runs no analytics, which matches the source. It omits the browser-session storage used for Pause motion. | **FIXED.** Mention the preference under Cookies and analytics and date the update. |
| C3 | P3 | `README.md:54–112`. Historical README text mixes past launch notes with current setup and points to a missing decision file. | **FIXED.** Mark the historical sections and document the current static setup, 404 handling and local checks. |

## Baseline coverage

- Chrome 158 headless rendered all four routes at 320, 360, 390, 430 and 768 CSS px, with additional checks at 256 and 1,366 px. Each request was fulfilled from the checkout through DevTools. No external network requests were needed.
- The five requested widths had no document-wide horizontal overflow. The two-row header was roughly 102 px tall and scrolled with the page. The nav has no disclosure, overlay or focus trap. The hero stage intentionally masks the lower part of the screenshots. The app reminder and the upper artwork sit above that mask. The credited AB2000 photography has no faces in these frames.
- The existing Python check passed for all routes, local links and fragments, heading/landmark counts, language, discovery metadata and CSP. Main content has a logical heading structure, image dimensions and text alternatives. The three public pages have a company footer and consistent mail address. No visible template tokens, filler text or unintended `TBC` entries were found. The “Coming soon” slot is intentional. No forms exist on this site.
- Stable colour pairs checked against the palette include cream on green CTA (5.05:1), cream on deep green hover (7.35:1), green text on parchment (6.03:1), soft ink on deep parchment (5.47:1), sky links on the lightest night card (6.50:1) and muted text on that card (7.29:1). The reduced-motion transition is called out above. Fonts are self-hosted WOFF2 with `font-display: swap`.
- Kit gaps are out of scope. The company site is static, has no forms service or installable app of its own, and links out to separately labelled concept demos.

## After the fixes

- Chrome 158 passed reflow, 44 px stand-alone targets and keyboard navigation across the four routes at 320, 360, 390, 430, 768 and 1,366 CSS px. Each skip link focused the current page’s main landmark. The 320 px hero fit the intended two lines. The 256 px check had no document-wide overflow and used the existing ellipses for cramped frame labels.
- Chrome confirmed immediate focus and fragment reveal even while the reveal observer was held back. Forced colours preserved the logo backdrop and button boundary. Reduced motion switched the chapter background and text together, left no looping animation and hid the pause control. The pause preference survived navigation in the same tab. Work’s contents stayed visible with JavaScript disabled.
- Chrome loaded the shared CSS and root home link on a simulated 404 at `/lost/path/page`. The 1× phone selected the 720 px PGL shot and the 3× desktop selected the full-size shot. The three smaller WebPs weigh 31,720, 59,956 and 79,422 bytes, a combined reduction of 293,128 bytes when all three smaller candidates are selected.
- `python scripts/check_site.py` and `node scripts/check_site.cjs` passed. The existing Python checker is unchanged.

## Verification limits and owner decisions

- **NOT FIXED · NEEDS CLIENT (John).** Live third-party links, banners, demonstration form behaviour and October download figures were unavailable offline. The public figures retain their October 2026 date and the existing links remain in place. `IMAGE_CREDITS.md` also records John’s outstanding confirmation on the three Minecraft project logos.
- **NOT FIXED.** Live response headers, field Core Web Vitals and assistive technology on physical devices were unavailable offline.
