# Scrollytelling and motion

> Update (27 December 2026): the editorial redesign replaced the category illustrations with photography and the hero motif with a photo and video panel; the parallax now moves that media. The patterns below are unchanged. Current measurements are in [visual-direction.md](visual-direction.md).

How the homepage tells its story on scroll, what was built, what was left out and how it was verified (27 December 2026).

Narrative: confidence (hero) → service discovery (sticky showcase) → customer understanding (client types) → professional guidance (value proposition, process) → consultation (finder, FAQ, closing action).

## Patterns selected

| Pattern | Where | Why |
|---|---|---|
| Sticky media with scrolling services | Homepage "Tres formas de acompañarle" | Service discovery is the page's main job. The visual and index tell the visitor which of the three areas they are reading while every service stays in normal flow. The section now also shows each service's summary, which the previous three-column list did not. |
| Scroll entrances | Section headings (mask rise) and the client-type, value-proposition and process items (fade and rise, staggered) | Marks the start of each stage of the story. Fires once and finishes on its own. |
| Parallax | Line motif in the hero brand panel, desktop only | The brief's hero treatment. Applied to the existing motif because there is no photography; a 10% drift, transform only. |

## Patterns omitted

| Pattern | Reason |
|---|---|
| Stacking process cards | The four steps are a title and one sentence each. Stacked full-height cards would add about three viewports of scrolling for content that fits in one row. |
| Expanding cover | No photography or section that benefits from an immersive transition. |
| Horizontal track | No content of that shape; the blog has no articles. |
| Hero entrance animation | The hero holds the LCP element and the primary action. Hiding it for an entrance would delay both. |
| Smooth scrolling (Lenis) | See dependencies. |

Static by design: service finder invitation, FAQ, closing call to action, footer.

## Dependencies: none added

The brief suggested considering GSAP, ScrollTrigger and Lenis. They were evaluated and not installed:

- The three selected patterns need an intersection observer, CSS transitions, CSS `position: sticky` and one CSS scroll-driven animation. None is scrubbed by JavaScript, so there is nothing for ScrollTrigger to synchronise, measure or refresh.
- GSAP with ScrollTrigger would add roughly 40 kB of compressed JavaScript to every page. The implementation added 2.6 kB to the homepage.
- Lenis replaces native wheel scrolling. For this audience and content the gain is cosmetic, while the risks are real (focus, anchors, find-in-page, assistive technology, overlays).

If a later section needs scrubbed, multi-step choreography (for example an expanding cover over photography), add GSAP then, registered in one module under `src/lib/motion`.

## Implementation

```text
apps/website/src/
  styles/motion.css                     All motion rules, in one file
  components/motion/ScrollReveal.tsx    Site-wide entrances, mounted once in the root layout
  components/motion/StickyStage.tsx     Generic sticky media + scrolling content
  components/sections/ServiceShowcase.tsx  Homepage use of StickyStage (server component)
  components/services/CategoryVisual.tsx   Photograph per category
```

### Entrances

Declared in markup: `data-reveal="fade"`, `data-reveal="mask"` (wrapper whose child rises), and `data-reveal-group` on a parent to stagger its children. `SectionHeading` and `ProcessSteps` take a `reveal` prop.

- Content is visible by default. Hidden starting states exist only under `html.motion-ready` and inside `prefers-reduced-motion: no-preference`.
- `ScrollReveal` adds `motion-ready` only after its observer is running. If the script does not load, throws, or `IntersectionObserver` is missing, nothing is ever hidden. This replaces a timeout: there is no state in which hidden content waits on code that failed.
- At start-up, anything on screen or already scrolled past is marked revealed without animating, so nothing flashes and a reload mid-page shows the content above.
- Entrances are CSS transitions triggered once; they finish regardless of scrolling and never replay.
- Keyboard focus entering unrevealed content reveals it immediately.
- The component re-scans on route change and disconnects its observer on cleanup.

### Sticky showcase

- Desktop (`lg` and up): two columns. The media column is `position: sticky` under the header; the content column's natural height is the scroll distance (three blocks of at least 68svh). No pinning, no measured or hardcoded distances, so resize and font loading need no recalculation.
- The active category is the block crossing the middle of the viewport (one intersection observer). The next visual wipes upward with a `clip-path` transition; earlier visuals stay underneath.
- The index is a real navigation landmark with anchor links and `aria-current="location"`.
- Below `lg`: the sticky column is not displayed and each category shows its own visual above its heading, in normal flow.
- Sticky ancestors use no `overflow: hidden`; clipped panels use `overflow: clip`.
- Without JavaScript the first visual stays and all content is readable.

### Parallax

CSS scroll-driven animation (`animation-timeline: view()`), transform only, compositor-driven, desktop only, off with reduced motion. Browsers without scroll-driven animations (Firefox by default) show the static motif.

### Reduced motion

No `motion-ready` class, no entrances, no parallax, instant visual changes. The sticky column remains (it is positioning, not motion) and the content order is unchanged. Changing the preference while the page is open takes effect immediately.

## Analytics considerations

No events were added. Reviewed against the `product-analytics` rule that every event must serve a decision:

| Question | How it is answered without new events |
|---|---|
| Do visitors reach the service categories? | GA4 enhanced measurement `scroll` (90% depth) gives a coarse signal. A dedicated section event was rejected: no decision depends on it that `service_view` does not already inform. |
| Does the showcase encourage service discovery? | Share of sessions landing on `/` that record a `service_view`, before and after the release date. |
| Do the animated sections help or obstruct conversion? | `consultation_start` and `generate_lead` rate for sessions landing on `/`, before and after, split by device category. |
| Is mobile usability comparable? | The same rates by device category. |

Record the release date as a GA4 annotation. A before/after comparison is not a controlled experiment; treat it as directional. If the question "is the showcase read to the end?" ever drives a decision, add one deduplicated event through `track()` with the category as its only parameter.

## Verification

Run locally on a production build, Chromium (Playwright 1.66 and Lighthouse 13.9).

| Check | Result |
|---|---|
| Lint, types, unit tests | Pass (63 unit tests) |
| End-to-end suite | 126 passed, 32 skipped by design (viewport-specific tests run once) |
| Slow scroll down and up, 1440 px | Nothing left hidden; no console errors |
| Fast scroll and jump to the end | Nothing hidden on screen; skipped sections reveal on the way back |
| Reload partway down | Scroll position restored; nothing hidden above the fold line |
| Resize across the breakpoint inside the showcase | Layout switches both ways; active state recovers; no overflow or errors |
| Mobile navigation open and close | Pass (existing tests) |
| Anchor navigation from the index | Target visible below the header |
| Reduced motion, including switching it while open | No hidden states, no parallax; showcase still tracks the category |
| JavaScript disabled | All headings, eight service links and actions visible |
| Keyboard | Focus reveals unrevealed content; existing keyboard tests pass |
| Horizontal overflow at 1440, 1024, 768, 390, 360 | None, before and after scrolling |
| Route changes | Entrances work again after client navigation; no errors |
| Accessibility (axe, WCAG 2.2 AA) | 0 violations, with motion (after entrances finish) and with reduced motion |
| Visual inspection | Screenshots reviewed at 1440, 1024 and 390 through the showcase |

### Performance (lab)

| Homepage | Before | After |
|---|---|---|
| Lighthouse mobile: performance / accessibility / best practices / SEO | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| Mobile LCP (simulated throttling) | 0.8 s | 0.9 s (three runs) |
| Desktop LCP | 0.2 s | 0.2 s |
| CLS at load, mobile and desktop | 0 | 0 |
| Total blocking time | 0 ms | 0 ms |
| JavaScript transferred | 260.2 kB | 262.8 kB |
| Page weight | 387 kB | 395 kB |
| Non-composited animations reported | n/a | 0 |

CLS measured with a `layout-shift` observer during a full scroll down and up: 0 at 1440, 1024, 768, 390 and 360 px, with no long tasks recorded.

The 0.1 s mobile LCP increase is the larger HTML (three illustrations rendered twice, for the sticky and stacked layouts). It is far inside the 2.5 s target.

### Found and fixed

- An entrance could overwrite the "revealed by keyboard focus" state and replay; revealed state is now final.
- axe reported low contrast on text that was mid-entrance; the accessibility tests now measure the final state and also run with reduced motion.
- On mobile the category name appeared twice (in the visual and in the heading); the stacked visual now shows only the number and count.

### Not checked

- **INP**: needs real interaction data; lab proxy only (0 ms blocking time, no long tasks while scrolling).
- **Field Core Web Vitals**: need production traffic.
- **Safari and Firefox**: only Chromium was run. Expected differences: Firefox shows no parallax; `overflow: clip` and `svh` need Safari 16 or newer.
- **Real touch devices and trackpads**: scrolling was driven by synthetic wheel events.
- **Screen readers**: not run. The visuals are hidden from assistive technology and the index is a labelled navigation.

### Limitations and recommendations

- The illustrations stand in for photography. When approved photography exists, pass images as the `visual` of each stage item; the wipe and layout need no change.
- Jumping far down the page (End key, anchor) leaves skipped sections unrevealed until they are scrolled into view; they are never visible in a half state.
- Entrances are limited to the homepage. Other pages can opt in with the same attributes.
