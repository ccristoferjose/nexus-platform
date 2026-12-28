# Design brief: NEXUS commercial website

Produced with the `product-design` skill as a reference. Deviations are listed at the end.

## Problem

- **Audience**: individuals, small taxpayers, entrepreneurs and companies in Guatemala, mostly without accounting knowledge, assumed to arrive mainly on phones from search or a referral. (Assumption: confirm device mix with analytics.)
- **User task**: understand whether NEXUS handles their situation and ask for a consultation.
- **Product goal**: qualified consultation requests, measured by `generate_lead`.
- **Constraints**: approved palette and typography; no confirmed photography, logo files, contact details, credentials or testimonials; formal Spanish.

## Hierarchy (homepage)

1. Hero: approved headline, the concrete offer in the supporting line, both actions, location.
2. Three service categories with direct links to all eight services.
3. Solutions by client type, for visitors who identify by who they are rather than by service name.
4. Service finder invitation, for visitors who recognised themselves in neither.
5. Value proposition (reassurance once the offer is clear).
6. Consultation process (what happens after contact).
7. Frequently asked questions (remaining doubt).
8. Closing call to action.

Omitted: resources (no genuine articles), statistics, testimonials, client logos, decorative dashboards.

## Primary action

- Label: **Solicitar asesoría**, identical in the header, hero, service pages, finder result and closing band (single constant in `config/navigation.ts`).
- Destination: `/contacto`, with the service preselected when the visitor comes from a service page or the finder.
- Secondary actions (Explorar servicios, WhatsApp, Encuentre su servicio) are outline buttons or text links.

## Journey and states

- **Finder**: one question per step, progress text and bar, back at every step, inline error when continuing without an answer, result with disclaimer, restart.
- **Form**: idle; field errors on blur and on submit with focus on the first invalid field; submitting (button label changes, repeat clicks ignored); error (message by cause, input preserved); success (heading receives focus, reference shown). When delivery is not configured the form is replaced by a notice.
- **Hand-off to WhatsApp**: opens in a new tab with a fixed pre-filled message naming the service.
- **No JavaScript**: all content, navigation links and FAQs (native `details`) work; the finder, form and mobile menu need JavaScript.
- Loading and empty states: pages are static, so none; the blog has an explicit empty state.

## Responsive and accessibility decisions

- Mobile first; verified at 320 px with no horizontal scroll. Multi-column layouts collapse to one column; the desktop navigation becomes a full-screen dialog.
- Focus ring: 2 px navy on light surfaces, white inside `.on-dark` sections.
- Measured contrast: slate on off-white 11.6:1; muted text on off-white 6.2:1; teal on white 4.9:1 and on off-white 4.6:1; white on teal 4.9:1; mint on navy 11.6:1; error red on off-white 6.1:1. Teal is not used for text on navy (3.1:1).
- Mobile menu uses a native modal `dialog` (focus trap, Escape, focus return). The services menu is a disclosure button with `aria-expanded`.
- Touch targets are at least 44 px for actions and navigation.

## Motion

State feedback everywhere: colour transitions, the progress bar width and icon rotation. The homepage adds three scroll patterns (sticky service showcase, section entrances, a hero parallax), all progressive enhancements that are off with reduced motion. See [motion.md](motion.md).

## Options considered

| Technique | Decision | Reason |
|---|---|---|
| Persistent mobile action bar | Rejected for launch | It would cover the finder controls and the form's submit button; the header action is always visible instead. Revisit with mobile data. |
| Rewrite the hero headline to state the offer | Adapted | The headline is approved copy; the supporting line and the section directly below carry the concrete offer. |
| Photography and video in the hero | Adopted (27 December 2026) | The owner supplied three photos and a video. See [visual-direction.md](visual-direction.md). |
| Service cards | Adopted on the homepage (27 December 2026) | Each service is a card with a hover state beside the category photo. Inner pages keep ruled lists so layouts do not repeat. |
| Carousel for client types | Rejected | Four items fit a simple grid. |

## Acceptance criteria

- [x] At 320 px no page scrolls horizontally (e2e).
- [x] The primary action uses the same label everywhere (single constant; e2e).
- [x] Interactive elements are keyboard reachable; finder completed by keyboard only (e2e).
- [x] With reduced motion all content is visible (e2e).
- [x] Form errors explain the problem and preserve input (e2e).
- [x] No automated WCAG 2.2 AA violations on key pages and states (axe, e2e).
- [ ] Screen reader pass (VoiceOver, TalkBack): pending, needs a person.
- [ ] Physical device and 200% zoom check: pending.

## Open questions and validation

- Does the client-type section help? Compare `service_view` by entry path once traffic exists.
- Is the finder used and completed? `service_finder_start` and `service_finder_complete`.
- None of these design choices is validated for conversion yet; there is no data.
