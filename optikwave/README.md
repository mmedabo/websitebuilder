# OptikWave website concept

A design concept for optikwave.com, made to present to the OptikWave CEO, CTO and sales team.
It is not the official OptikWave website. Every page has `noindex`.

## Pages

| Path | What it is |
| --- | --- |
| `/` | The concept site: 3D hero, the DWDM "follow one wavelength" journey, UTP series, boards, capacity planner, converters, solutions, partners, insights, contact |
| `/present/` | A 9-slide deck for the meeting. Use the arrow keys, Home and End. `#n` opens slide n |
| `/audit/` | A review of the current optikwave.com: what a visitor sees, why it matters, and how the concept handles it |
| `/hero-lab/` | Ten live sketches of hero ideas (fibre layers, total internal reflection, waves to photons, prism, fringes, flare, 16QAM, spectrum, ROADM mirror, dive into the fibre). "View large" opens one full screen |
| `/scroll-stories/` | Six scroll-driven stories: Build the node, Strip the fibre, Five chassis, Copper to fibre, Many wavelengths one fibre, Fill the band. The scene is pinned and the scroll plays it, forwards and backwards |
| `/prototypes/` | Live previews of four ways to use the stories: all three in the home page, story 3 only, three more stories, and three site versions side by side |
| `/v2/` | **Design 2**: the same content and visuals in a different frame: a fixed background that travels from a globe into a fibre bundle, a progress rail, glass panels. Dark or light; photo or drawn globe |
| `/photon-flow/` | **Sample**: one DWDM link drawing that zooms to each stage as you scroll, with photon lines from each board in the card to its place in the link |
| `/datasheet/` | The datasheet library: every datasheet, a chassis finder, a side-by-side compare and a search across every spec |
| `/datasheet/<id>/` | One web datasheet per product (5 chassis, the service boards, 4 media converters). "Save as PDF" prints a short A4 datasheet |

## Run it

```sh
npm ci
npm run dev          # http://localhost:5173/
npm run build        # dist/ ; set BASE=/sub/path/ to host under a sub-path
                     # (scripts/sheet-pages.mjs then writes one folder per datasheet)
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

## Datasheets

The current Datasheet page offers one 25 MB PowerPoint file. The concept turns the same data into web datasheets
(`src/datasheets.ts`, `src/datasheet/`):

- **Same words as the source.** Every label and value is copied from the brochure or the product page, typos included.
  Where the source looks wrong, the value stays and gets a yellow review tag ("cable tag") with a note for the team, for
  example "AP-MC G101" as the model code on the MC-X101 page, or "5 Walt". The review notes can be hidden before printing.
- **Diagrams drawn from the data:** a front-view slot map and a top-view airflow for each chassis (dashed slots on the
  UTP1200-5U depend on the power supply), port paths for each converter mode, line rate against grid slot for the boards,
  a reach chart for the MC-X101 optics, and the product's place in the DWDM link.
- **Print:** an A4 stylesheet. Every sheet prints to two or three pages, white, with its source and the contact line.
- **Header:** stays at the top while the sheet scrolls. "Home" goes back to the design the visitor came from
  (Design 1 or Design 2); "All datasheets" goes to the library.
- **Library:** a chassis finder (role, slots, airflow), a compare that marks the rows that differ, and a spec search that
  treats every dash alike, so "-72" finds "–72".

## Hero concepts

The ten hero ideas are grouped into three concepts (`src/herolab/concepts.ts`). On the home page they take turns
in a framed screen beside the headline, every 12 seconds, in every background option.

| Concept | Ideas | Story |
| --- | --- | --- |
| 1 · Inside the fibre | 01 + 02 + 10 | The fibre's layers, light bouncing in the core, then a dive into the core |
| 2 · Many wavelengths (λ), one fibre | 03 + 04 + 08 + 05 | Combine in the MUX, carry, split in the prism, measure on the spectrum line; fringes as texture |
| 3 · Coherent light carries data | 07 + 09 + 06 | 16QAM symbols, a ROADM mirror the visitor steers, and glow |

Tabs pick a concept and stop the turn; Pause and Play control it. `?hero=1`, `2` or `3` opens one concept;
`?hero=3d` shows the original 3D hero ("Original 3D" button; "Show the three concepts" goes back). With reduced
motion the concepts do not turn and each shows a still frame. The hero ideas page shows the three concepts above
the ten tiles.

## Design 2

A second design for the customer to compare, at `/v2/` (`v2/index.html`, `src/v2.tsx`, `src/v2/`). The idea for the
background and flow comes from a friend's version of the site; the code, the globe and all content are ours.

- **Background** (`src/v2/flow.ts`): one fixed canvas. Scrolling past the hero "dives" in: the globe grows
  and fades, and a bundle of thirty fibre strands flows across the page with photons (one per wavelength colour)
  travelling toward the viewer; scroll speed pushes them. After the first screen the bundle calms behind the content.
- **Globe** (`?globe=photo` or `?globe=drawn`):
  - Photo (default): an original image of Earth at night, with fibre routes from Singapore across Southeast Asia
    (`public/img/globe-photo-3840.webp`, `globe-photo.webp` at 1920 px and `globe-photo-960.webp` for phones; the
    browser picks one by screen size and pixel density). Generated for this concept with FLUX.2 [dev] on Cloudflare
    Workers AI at 1920 px, then upscaled 4× with Real-ESRGAN (x4plus) and reduced to 3840 px. It is not a stock photo.
  - Drawn: a dotted Earth drawn in code, with network arcs from Singapore and light travelling on them.
- **Background** (`?look=dark` or `?look=light`): dark is the default. Light uses a pale page, ink-coloured strands
  and the photo globe in a framed panel.
- **Readability**: past the hero, a veil between the moving light and the content keeps text readable. Panels are
  more opaque, rail labels sit on a solid chip, and text over the strands has a halo. A scripted check scrolls the
  page in half-screen steps on desktop and phone and measures the contrast of every text against the pixels behind
  it. Dark went from 161 to 11 samples below WCAG AA; light from 621 to 9. The rest are small rail labels and text
  passing under the fixed switch at the bottom.
- **Switches**: "Design 1 / Design 2" is in the header of both designs (D1 / D2 on phones). The background and
  globe choice is at the bottom left; on phones it folds into an "Options" button. Choices are kept in the address
  and in the browser.
- **Header**: stays at the top while you scroll, with a solid bar once you leave the hero, so the menu is always one
  tap away.
- **Flow**: a progress rail on the left with one node per section; uppercase monospaced labels; glass panels;
  glowing pill buttons.
- **Content**: the same sections as Design 1 (the 3D walk-through, the rack story, boards, planner, converters,
  solutions, why, partners, insights, contact), plus "Not a parts broker" with the three proof points.
- Styles are scoped to `[data-design='2']`, so Design 1 is unchanged. Design 2 ignores the Design 1 background switch.

## Photon flow sample

A sample for a later merge into Design 1 or Design 2, at `/photon-flow/` (`photon-flow/index.html`, `src/photon-flow.tsx`,
`src/photon-flow.css`). The techniques come from a study of hosted.ai (`../reference/hosted-ai/NOTES.md`). No code or
assets are copied.

- **Drawing**: one SVG of a DWDM link: client, transponders (T4QEH, T4QH, T2DH, M20DH), MUX, EDFA booster, OLP,
  OTDR, line amplifier, RA, ROADM with TFF add/drop, OCM with NMS, pre-amplifier, DEMUX, transponders, client.
  Photons are dashed strokes that move along each wavelength path. A mask fades them along the fibre; each amplifier
  restores them.
- **Zoom**: the drawing is sticky. Each card has a target view box. Scroll position moves the view box between
  cards and rests while a card is in the middle of the screen.
- **Focus**: the parts of the active stage are bright, the rest is dim.
- **Photon lines**: one full-screen canvas draws a curve from each board in the active card to its part in the
  drawing, with particles in the channel colours. Point at a board to light up its line. On phones the drawing is on
  top and the lines start at the top of the card.
- **Data**: the cards use the wavelength journey (`journey` in `src/content.ts`). Nothing new is claimed.
- Reduced motion: no moving photons; the view box jumps to the active stage. The loop runs only while the flow is on
  screen; device pixel ratio is capped at 2.
- Linked from `/prototypes/`. Design 1 and Design 2 are not changed.

## Scroll stories

The technique of scroll-scrubbed product pages, with OptikWave's own content (`src/stories.tsx`, `src/stories/strip.ts`):

1. **Build the node**: the UTP1800-2U; the T4QEH, OMD, EDFA and OLP boards slide out one by one with their brochure
   wording, then slide back in.
2. **Strip the fibre**: jacket, coating and cladding peel back; the bare core lights up and fans out into eight
   colours. Layer sizes are the usual single-mode figures, drawn not to scale.
3. **Five chassis options. One service architecture.** (brochure slide 7): a 19-inch rack drawn to scale
   (482.6 mm wide, 44.45 mm per unit); the slot grows from 1U to 2U to 5U through the five chassis, with their figures.

4. **Copper to fibre** (MC-C101): copper in on TX, the LINK/ACT LED, light out on FX, with the site's wording.
5. **Many wavelengths, one fibre**: eight wavelengths bend into the MUX, travel as one, and a prism splits them again.
6. **Fill the band**: the C-band fills with 96 × 200G (19.2 Tb/s), regroups as 48 × 400G, then 48 × 800G (38.4 Tb/s);
   brochure figures, labelled as a theoretical maximum.

With reduced motion each story is a list of stills with its text.

### Prototypes in the home page

- `?stories=all`: Strip the fibre after the hero; Build the node and Five chassis in the UTP series section
  (Five chassis is the standard UTP series section).
- Five chassis is the standard UTP series section of the home page; the old `?stories=rack` links still open it.
- `?embed=1`: used by the previews on `/prototypes/`. The page never saves a background or effects choice to the
  browser, hides the switch, and uses the flat drawings instead of WebGL.

## Section background effects

Eight sections carry a quiet moving background built from the hero ideas (`src/ambient.ts`,
`src/components/Backdrop.tsx`). Each drawing stays on screen while its section scrolls past and keeps to the edges.

| Section | Effect | From idea |
| --- | --- | --- |
| UTP series | Fibres with light pulses | 03 |
| Service boards | 16QAM constellation on the right edge | 07 |
| Capacity planner | Spectrum line along the bottom | 08 |
| Media converters | Rays bouncing in a band, as in the core | 02 |
| Solutions | Prism fan from the top-right corner | 04 |
| Why OptikWave | Fibre layer rings from the bottom-right corner | 01, 10 |
| Partners | Interference fringes from the right edge | 05 |
| Contact | Fibres meeting in a MUX | 03 |

On the light options they draw in ink (solid, faint, deeper colours). "Effects on / off" in the switch hides them;
`?fx=off` opens the site without them. Reduced motion shows still frames.

## Background options

Every page has a "Background" switch (bottom left; in the deck's header). The choice is kept in the address
(`?theme=`) and in the browser, so a link opens the same option. Dark stays the default.

| Option | `?theme=` | What it does |
| --- | --- | --- |
| Dark | `dark` | The original dark site |
| A · Light, dark screens | `screens` | Light page; the light effects sit in dark "instrument screens" (the hero panel, the 3D walk-through) |
| B · Light, ink drawing | `ink` | Everything light; the 3D scenes draw with solid dots and deeper colours instead of glow |
| C · Light, dark in the fibre | `dive` | Light page with the hero screen; the walk-through section fades to dark and back |
| D · Auto | `auto` | A on a light device setting, Dark on a dark one |

Tokens: `--sm-text`, `--on-accent`, `--scrim` and `--ch0`…`--ch7` change per option; `.screen` brings the dark tokens
back inside a light page. The scenes take an `ink` palette (`src/scenes/palette.ts`). Axe checks run on options A, B and C.

## Principles carried over from the II concept

- Original wording and original product photos; new text only where the old site had none (headings, the DWDM explanations).
- Diagrams and infographics drawn from the data instead of stock images.
- No "AI template" look: no gradient text, no mono uppercase labels, no pill buttons, no blurred colour blobs.
  Sections carry a numbered label over a full-width rule.
- Devices from the trade: rack-unit hairlines (one every 44 px) behind the hero and the deck, and single-mode fibre
  yellow (`--sm`) for section numbers, the active step and review tags.
- Type scale `--fs-12` … `--fs-56` and fluid `--fs-display/h2/h3/lead/stat`; spacing on a 4 px grid, `--s4` … `--s56`.
- Micro-interactions: a check mark draws when a link is copied, finder results slide in, buttons give press feedback.
  All stop with reduced motion.
- Tested in Playwright, with axe on every page type.

## Not invented

- No prices, people, customers, certifications or delivery times.
- The capacity planner multiplies brochure figures (line rate, grid, 191.3–196.1 THz, OMD40/48/96). The page labels the result as a
  theoretical maximum.
- Categories with no products on the current site (transceivers, switches, NMS) show their tagline and a route to sales, with no models.
- Each wavelength (λ) is drawn in its own colour as a teaching device; the page says that C-band light is infrared.
- Wording: "wavelength (λ)" is the term; "colour" stays only in brochure text ("colour or grey light") and the industry phrase "grey to colour".

## How it is built

- Vite, React 19, TypeScript. three.js with @react-three/fiber for the two 3D scenes.
- The 3D scenes load after the page text, in their own chunk. The main bundle is about 22 kB.
- Without WebGL, or with reduced motion, the journey shows a flat SVG diagram (`src/components/LinkDiagram.tsx`).
- Fonts: Space Grotesk (headings), Inter (text), JetBrains Mono (specs), all self-hosted.

## Tests

`tests/site.spec.ts` checks page load without errors, images, no sideways scroll, nav links, the journey stage tracking,
the fibre-cut and weak-channel demos, the rack story in the UTP series, the board filter, four planner cases, the deck navigation, and the
reduced-motion fallback. `tests/datasheet.spec.ts` checks every datasheet address, the verbatim values and review flags,
the diagrams, the print layout (white, at most three A4 pages), copy link, the finder, the compare and the search.
`tests/a11y.spec.ts` runs axe (WCAG 2.1 A/AA) on every page type.
