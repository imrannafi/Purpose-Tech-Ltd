# Purpose Tech Ltd. — website

Single-page marketing site for Purpose Tech Ltd. (ERP & management systems, mobile apps, custom software). Est. 2026, Dhaka.

Built with **Vite + TypeScript**, **GSAP + ScrollTrigger** (pinning, scrubbing, entrances) and **Lenis** (smooth scrolling). There is no UI framework: the page markup is rendered from the content file **at build time**, so the shipped HTML is complete for SEO and first paint, and the scripts only add motion and interaction.

## Run

```bash
npm install
npm run dev        # http://localhost:5173 (edits to content/site.ts reload the page)
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/ at http://localhost:4173
```

Node 18+ is required (developed on Node 24).

## Deploy

**Vercel (recommended).** Import the repo. The framework preset is detected as Vite and the build command is `npm run build`. `api/contact.ts` deploys automatically as the contact-form function. Set these environment variables:

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com), used to email enquiries |
| `CONTACT_TO` | Inbox that receives enquiries (default `purposetechltd@gmail.com`) |
| `CONTACT_FROM` | A sender on a domain you verified in Resend, e.g. `Purpose Tech Website <web@yourdomain>` |

**Any static host** (Netlify, Cloudflare Pages, S3, cPanel): upload `dist/`. Without the `/api/contact` function, the form automatically falls back to opening the visitor's email app with the message pre-filled (`mailto:`).

Before launch, replace `https://www.purposetech.example` with the real domain in `content/site.ts` (`url`), `public/robots.txt` and `public/sitemap.xml`.

## Where to edit things

| What | Where |
|---|---|
| **All copy, numbers, links, services, the nine solutions, contact details** | `content/site.ts` |
| Colours, type scale, layout, breakpoints | `src/styles.css` (tokens at the top) |
| Page markup (generated from the content file) | `src/render.ts` |
| Motion: preloader / hero / cards / gallery / header + footer | `src/preloader.ts`, `src/hero.ts`, `src/services.ts`, `src/gallery.ts`, `src/chrome.ts` |
| Contact form, solution sheet, All Solutions overlay, mobile menu | `src/dialogs.ts` |
| Contact email function | `api/contact.ts` |

**Owner must confirm before launch** (marked `OWNER TO CONFIRM` in `content/site.ts`): the production URL, email, location, phone number (empty = a "coming soon" placeholder is shown), and social links (an empty `href` shows a plain label). The Privacy and Terms pages (`privacy.html`, `terms.html`) are placeholders.

## Assets

Asset source files live in `assets-src/`. Regenerate everything with `npm run assets`.

| File(s) | Produced by | Notes |
|---|---|---|
| `public/brand/shield.png` (full res), `shield-256.webp`, `shield-128.webp`, `shield-64.png` | `scripts/build-logo.mjs` | **Cleaned, transparent logo** cut from `assets-src/logo-source.png` |
| `public/brand/lockup-light-bg.png` | same | Shield + "PURPOSE TECH LTD." + tagline, transparent |
| `public/og-image.png` (1200×630) | same | Social / Open Graph image |
| `public/favicon.ico`, `favicon-16/32.png`, `apple-touch-icon.png`, `icon-192/512.png`, `icon-maskable-512.png` | same | Favicons and app icons from the shield |
| `public/media/hero-swirl(.webm/.mp4/-sm.*)`, `hero-swirl-poster.webp` | `scripts/build-media.mjs` | Hero swirl loop from the supplied 8.8 MB GIF, slowed to ~55 % speed with motion-interpolated frames so it stays fluid (`SLOW` in the script sets the speed); uses the `ffmpeg-static` dev dependency |
| `public/art/placeholder-*.svg` (13 files) | `scripts/build-art.mjs` | **Placeholder** clay-style renders (white / silver / sapphire, tiny red details): hero tile, 3 service cards, 9 solutions. Swap for real 3D renders by keeping the file names or editing the paths in `content/site.ts`. |
| `public/fonts/inter-tight-{300,400,500}.woff2` | copied from `@fontsource/inter-tight` | Inter Tight, SIL Open Font License (`public/fonts/OFL-LICENSE.txt`) |

The supplied `assets-src/sphere-source.gif` is kept for reference only. The preloader sphere is pure CSS so the preloader never waits on an 8 MB file.

## Motion system

All motion follows one vocabulary, so the site feels consistent:

- **Easings** (CSS tokens in `src/styles.css`, mirrored in GSAP):
  - expo-out (`--ease`) for entrances
  - quint-out (`--ease-out`) for hovers and UI feedback
  - in-out (`--ease-io`) for looping or ambient motion
  - ease-in (`--ease-in`) for exits
- **Durations:** colour changes 0.4 s, hover movement 0.6–0.7 s, image zooms 0.9 s, text line reveals 1.1–1.3 s with 0.12–0.14 s between lines.
- **Performance:** only `transform` and `opacity` animate (plus a small blur on the preloader letters). Centring uses the standalone `translate` property, so GSAP transforms never fight CSS layout.
- **Smoothing:** Lenis smooth scrolling (lerp 0.085), scrubbed sections with 0.8–1.2 s catch-up, eased depth scaling on the card stack, and distance-aware anchor scrolling with an in-out curve.
- **Dialogs** animate in and out, including when closed with Escape or a backdrop click.
- **Reduced motion** turns all of this off.

## Extrapolated decisions

These are things the reference recording doesn't show, or where the brief left a choice open:

**Brand and logo**
- The supplied logo file is the **shield only, on a dark-grey vignette** (not a flat magenta key, and with no wordmark or tagline). The background was removed with an edge flood-fill plus a soft matte that un-mixes the dark backdrop from edge pixels (no fringes; 0 magenta pixels). The "PURPOSE TECH LTD." wordmark and "EST. 2026 · TRUSTED · INNOVATIVE" tagline in the lockup (footer, OG image) are set in type next to the shield rather than redrawn as artwork.
- The scroll-cue button uses the full-colour shield inside the 44 px ink circle (it stays legible at 26 px).

**Preloader**
- The shield mark sits above the wordmark (as the brief requested). The counter follows real signals (fonts, window load, hero images), with a 2.6 s minimum and a 6.5 s cap. It glides toward its target and drives a hairline progress bar. It's skipped for the rest of the session after the first view, and always skipped for reduced motion.
- The 0.35em → 0 tracking is done with per-letter transforms instead of `letter-spacing`, so it causes no layout shift.

**Hero**
- The counter card starts on page 01 (ERP Systems), auto-advances every 5 s, and pauses on hover, on focus, and when off screen. Clicking a page recounts the number.
- The hero swirl is the supplied swirl animation as a large, centred, slowed looping muted video, blended onto the cool panel tint. It is hidden under the preloader, paused when off screen, and frozen on its poster for reduced motion. The mouse parallax is ±12 px on desktop with a fine pointer only.
- The help and user circles in the hero notch, the gallery bar and service card 3 all open the contact sheet (there are no accounts on the site).

**Service cards**
- Card 3's four phase dots are Plan, Design, Build and Support. Support ends half-filled, as in the reference, which reads as "ongoing".
- Card 2's "Our Engineering Team" avatars are neutral gradient initials (PT, EN, UX, QA) to be replaced by real team photos. No stock faces are used.
- A card's pale-heading and ghost-pill "from" states are applied only as it approaches from below the fold, so the page at rest is always fully readable and passes contrast checks.

**Gallery**
- One pinned, scrubbed, fully reversible timeline over 300vh plays four cards → filmstrip → slight drift → back to four cards, then unpins. Scrolling back up reverses everything. A straight scroll down therefore reproduces the recording.
- Hover scales the image to 1.04 and turns the label ink. Click opens a sheet with title, description, three feature chips and "Request a demo", which opens the contact form with the right interest pre-selected. "All Solutions" opens a full-screen grid of all nine.

**Footer and contact**
- The whole "Let's Get In Touch" band opens the contact sheet. When a phone number is set in `content/site.ts`, the phone circle becomes a `tel:` link.
- The four-column footer body, bottom row, Privacy and Terms pages are new (none appear in the recording).
- Contact sheet: native `<dialog>` (focus trap, Escape to close, backdrop click to close), inline validation, honeypot, loading state, success state and `mailto:` fallback. It is full-screen on phones.

**Responsive** (the recording is desktop only)
- 768–1023 px: no rail, the nav collapses into a menu button, and the pinned gallery morph is kept.
- Under 768 px: stacked hero, one-column sticky cards, and a scroll-snap gallery carousel with dots.
- Over 2000 px the hero and header are capped and centred. There is no horizontal overflow from 320 to 2560 px (checked).

**Reduced motion:** no preloader, no smooth scrolling, no pinning or scrubbing. Cards and the gallery become a static layout, and counters show their final values.

## Quality checks run

- No horizontal scroll at 320, 390, 900, 1280 and 2560 px. No console errors.
- Keyboard: skip link, visible 2 px focus rings, dialogs trap focus and close on Escape. Form errors are announced and focus moves to the first invalid field.
- **Lighthouse (desktop, headless Chrome, local preview): Accessibility 100, Best Practices 100, SEO 100, Performance ≈ 75–84.**
  - LCP is 0.3–0.5 s and CLS is 0.016.
  - The performance gap comes from Total Blocking Time and Speed Index. Headless Chrome records ~400 ms of rendering work while the required full-screen animated preloader is on screen, and the final frame can't appear before the preloader (now ~4 s including its zoom-through) ends.
  - With the preloader skipped, the same page scores 99. Shortening the preloader's 2.6 s minimum (`preloader.minDuration` in `content/site.ts`) trades fidelity for score.
