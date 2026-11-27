# OptikWave website concept

A design concept for optikwave.com, made to present to the OptikWave CEO, CTO and sales team.
It is not the official OptikWave website. Every page has `noindex`.

## Pages

| Path | What it is |
| --- | --- |
| `/` | The concept site: 3D hero, the DWDM "follow one wavelength" journey, UTP series, boards, capacity planner, converters, solutions, partners, insights, contact |
| `/present/` | An 8-slide deck for the meeting. Use the arrow keys, Home and End. `#n` opens slide n |
| `/audit/` | A review of the current optikwave.com: what a visitor sees, why it matters, and how the concept handles it |

## Run it

```sh
npm ci
npm run dev          # http://localhost:5173/
npm run build        # dist/ ; set BASE=/sub/path/ to host under a sub-path
npm test             # Playwright, against the build
```

In this container, run the Chromium projects only:

```sh
PW_CHROMIUM=/opt/pw-browsers/chromium npx playwright test
```

## Content sources

All copies are in `../reference/optikwave/`.

- **optikwave.com**, crawled in November 2026: headline, company text, proof points, solutions, partner program,
  media-converter specs, blog and news titles. The WordPress REST and WooCommerce Store API responses are in `api/`.
- **UTP brochure v1.3** (`wp-content/uploads/2026/10/OptikWave-UTP-Brochure-v1.3-20260826.pptx`, the only file on the
  site's Datasheet page): chassis specs, client services, the board list, product photos and the logo.
- **DWDM explanations** in the journey are general optical-networking background. They name an OptikWave board only
  where the brochure gives that board the function.
- **The journey idea** comes from the signal-flow walk-through in "DWDM Signal Flow in 3D" by OpticsTrans on YouTube
  (https://youtu.be/w0EwmlwxwpY). The concept builds its own scene in three.js; it uses no footage or images from the video.

`src/content.ts` marks the source of each block. `src/audit-data.ts` names the page behind each finding.

## Not invented

- No prices, people, customers, certifications or delivery times.
- The capacity planner multiplies brochure figures (line rate, grid, 191.3–196.1 THz, OMD40/48/96). The page labels the result as a
  theoretical maximum.
- Categories with no products on the current site (transceivers, switches, NMS) show their tagline and a route to sales, with no models.
- The channel colours are a teaching device. The page says that C-band light is infrared.

## How it is built

- Vite, React 19, TypeScript. three.js with @react-three/fiber for the two 3D scenes.
- The 3D scenes load after the page text, in their own chunk. The main bundle is about 22 kB.
- Without WebGL, or with reduced motion, the journey shows a flat SVG diagram (`src/components/LinkDiagram.tsx`).
- Fonts: Space Grotesk (headings), Inter (text), JetBrains Mono (specs), all self-hosted.

## Tests

`tests/site.spec.ts` checks page load without errors, images, no sideways scroll, nav links, the journey stage tracking,
the fibre-cut and weak-channel demos, chassis tabs, the board filter, four planner cases, the deck navigation, and the
reduced-motion fallback. `tests/a11y.spec.ts` runs axe (WCAG 2.1 A/AA) on every page.
