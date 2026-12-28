# Visual direction: corporate editorial

Adopted 27 December 2026. Palette and typefaces are unchanged (Strategic Confidence; Manrope and Inter).

## Principles

- **Image-led**: photography carries the hero and the service categories.
- **Bold typography**: the homepage headline uses Manrope 800 up to 4.75rem; section titles can use the larger `title` size.
- **Colour blocking**: navy panels (slogan, service finder, closing action) against white and off-white. Teal circles are decoration only and never sit behind body text.
- **Rounded shapes**: `--radius-md` 0.625rem (controls), `--radius-lg` 1.25rem (cards, tiles), `--radius-xl` 1.75rem (media panels).
- **Varied layouts**: each section has its own form so cards do not repeat.

## Where each layout is used

| Section | Layout |
|---|---|
| Homepage hero | Headline and actions, then a wide media panel (still image with a silent video loop) and the slogan block |
| Homepage services | Sticky category photo with service cards scrolling beside it (stacked photo per category below 1024 px) |
| Homepage client types | Bento: four equal tiles and one tall navy tile for the service finder |
| Homepage value proposition | Sticky title with a numbered list |
| Homepage process | Four numbered cards |
| Closing action (all pages) | Rounded navy panel |
| `/servicios` | Photo beside each category, alternating sides; services stay as ruled lists |

Bento is used once, where one tile (the finder) has a different job from the others.

## Microinteractions

Service cards: border, shadow and a filled arrow on hover. Photos on `/servicios` zoom 4% on hover. Arrows shift on link hover. All transitions are removed with reduced motion.

## Media

| File | Use |
|---|---|
| `public/images/services/services_3.png` | Contabilidad |
| `public/images/services/services_2.png` | Asesoría |
| `public/images/services/services_1.png` | Gestiones |
| `public/media/hero.mp4`, `hero-poster.jpg` | Hero loop and still, derived from `public/video/hero1.mp4` |

- The mapping is in `apps/website/src/content/media.ts`. Photos are served through `next/image` (resized, modern formats, lazy below the fold).
- The hero video is the first 6.4 s of the source, without audio, 686 kB. The last shots were cut because they show a document with illegible text in close-up.
- The video is requested only in the browser, when motion is allowed and data saving is off, and has a pause button. Otherwise the still is shown.
- Photos are decorative (`alt=""`): the adjacent text carries the information, and the people shown are not presented as the firm's staff.
- `public/video/hero1.mp4` (4.1 MB) is not referenced by the site.

## Verification (local production build, Chromium)

| Check | Result |
|---|---|
| Lint, types, unit tests | Pass (63 unit tests) |
| End-to-end suite | 129 passed, 35 skipped by design |
| axe WCAG 2.2 AA | 0 violations |
| Lighthouse homepage, mobile and desktop | 100 in every category |
| LCP | 0.9 s mobile, 0.4 s desktop (was 0.9 s and 0.2 s) |
| CLS, total blocking time | 0, 0 ms |
| Page weight | 1.28 MB mobile, of which video 687 kB (was 395 kB) |
| Screenshots reviewed | Homepage at 1440 and 390 px; `/servicios` at 1440 px |

Not checked: Safari and Firefox, real devices, video autoplay on iOS low-power mode (the still remains if playback is blocked), other pages' screenshots after the radius change.
