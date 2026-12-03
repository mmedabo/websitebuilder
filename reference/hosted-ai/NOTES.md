# hosted.ai: how the front end works (study notes)

Studied on 2026-12-03 from the public home page. These notes describe the techniques in our own words.
We do not copy their code, text, fonts or images. We reuse ideas only.

## 1. Build and look

- Webflow site. All motion is hand-written canvas 2D and SVG code, inline in the page. No animation library. No WebGL.
- About 49 canvases on one page. Each canvas runs only while it is on screen.
- Palette: off-white (#f2f1ec), greys and near-black, plus **one** accent colour (orange #ff4f00).
  The accent marks only the thing that matters in each picture (money, the active item).
- Dark sections alternate with off-white sections. The change of background marks a change of topic.
- Type: a wide grotesque for headings, a technical sans for body, a mono face for small labels under diagrams.
- Big numbers with the accent on one character ("2.8x", "100.").

## 2. One visual unit, used everywhere

- The brand mark is a grid of dots (8 × 7). Each dot has one of four sizes (0, ¼, ⅓, ½ of the cell).
- The same dot is reused for the logo, the GPU fleet, the platform node and the charts ("each dot a GPU-hour").
- Result: every diagram looks like part of one system. The product is *drawn from the brand unit*.

## 3. Techniques that emphasise the product

### 3.1 Text-to-dots morph (hero heading)

1. Draw word A and word B on an offscreen canvas in the page font.
2. Read the pixels (getImageData). Keep one sample point every `fontSize / 12` px where the alpha is high.
3. Pair each point of A with a point of B. Extra points of A fade out.
4. Move each particle on a quadratic Bezier arc (control point above both ends).
   Use easeInOutCubic. Delay each particle by its x position, so the change sweeps left to right.
5. Colour goes grey → accent → ink during the move.
6. Remove the canvas at the end and show the real text. Skip all of it for reduced motion.

### 3.2 Point-cloud hero

- About 12 000 points, sampled on simple 3D shapes (sphere volume and surface, box faces and edges, lines, rings).
- Seeded random numbers, so the shape is the same on each load.
- The points form the logo, scatter into a cloud, then form the product (a GPU card with fans).
- A small label follows one point ("GPU-xx · partner · 2.8x"). This ties the abstract cloud to a real unit.

### 3.3 Flow diagram with focus (fleet → platform → revenue streams → buyers)

- HTML lists for each column. SVG wires are drawn *between the real DOM elements*:
  read each element's rect with getBoundingClientRect, then draw a cubic Bezier
  `M a,c C a+L,c  b-L,d  b,d` with `L = (b − a) / 2`.
- Each wire is drawn twice: a thin base line, plus a "flow" copy with an animated dash.
- Hover on one item → the diagram goes to *focus* mode: the connected wires turn accent and bright,
  all other wires dim, the connected targets light up.
- Recompute on resize, on load and on `document.fonts.ready`.
- At 1000 px and below the diagram is hidden. A simple stacked list of steps replaces it.

### 3.4 Particle ecosystem (canvas)

- Particles travel on cubic Bezier paths: source → hub → channel, and return in the accent colour ("revenue").
- Spawn rate is per second (scaled by frame time), not per frame.
- Small sideways jitter `j · sin(πu)`, so the ends stay fixed and the middle wanders.
- Tabs pick one channel. The others drop to 15 % alpha. A ring pulses on the active node.
- Device pixel ratio capped at 2. IntersectionObserver starts and stops the loop. ResizeObserver redraws.

### 3.5 Dot stacks

- Two columns of dots compare two options. Dots appear one by one with a staggered CSS delay.

## 4. Accessibility and performance habits

- Each canvas has `role="img"` and an `aria-label` that says what the picture shows.
- `prefers-reduced-motion` turns every animation into its end state.
- Loops stop off screen. DPR ≤ 2. No library weight.

## 5. What OptikWave can use

| hosted.ai idea | OptikWave use |
|---|---|
| One accent colour for "the thing that matters" | Keep the wavelength colours for light; use one accent for the active product. |
| Wires drawn between real DOM elements | Photon lines from a product card to its place in the DWDM link. |
| Focus mode (active bright, rest dim) | Light up the active stage of the link (transponder, MUX, EDFA, ROADM, OCM). |
| Particles on Bezier paths, spawn per second, jitter | Photons on fibre paths; channels merge at the MUX and split at the DEMUX. |
| Text-to-dots morph | Heading "8 services" → "1 fibre" made of photons (later idea). |
| Point cloud forms the product | A board or chassis drawn in photons (later idea). |
| Mobile fallback list | Stacked stage list on phones. |

First sample built from this study: `optikwave/photon-flow/` (scroll-zoom link with photon connectors).
