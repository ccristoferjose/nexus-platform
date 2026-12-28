# Validation report

Date: 27 December 2026. Environment: macOS, Node.js 24.12, npm 11.6, Next.js 16.5.3, Chromium (Playwright 1.66). Everything below was executed locally against a production build; nothing was deployed.

> Update: the homepage scrollytelling work and its verification are reported in [architecture/motion.md](architecture/motion.md). Test counts below predate it; the suite is now 63 unit and 126 end-to-end tests.

## Results

| Check | Command | Result |
|---|---|---|
| Lint | `npm run lint` | Pass, 0 warnings |
| Types | `npm run typecheck` | Pass |
| Unit tests | `npm test` | 63 passed (5 files) |
| Production build | `npm run build` | Pass: 24 prerendered routes, 1 dynamic (`/api/leads`) |
| End-to-end | `npm run test:e2e` | 99 passed, 7 skipped by design (device-specific tests), desktop and mobile viewports |
| Accessibility (automated) | axe in Playwright, WCAG 2.0/2.1/2.2 A and AA rules | 0 violations on 9 pages plus consent banner, open menus, form errors and finder result, both viewports |
| Broken links | e2e crawl of internal links found on 18 pages | All respond 200 |
| Horizontal overflow at 320 px | e2e | None on 9 pages |
| Dependency audit | `npm install` | 0 known vulnerabilities |

The 7 skipped tests are the desktop-only tests on the mobile project and the mobile-menu tests on the desktop project.

### Lighthouse 13 (local production server, headless Chromium, simulated throttling)

| Page | Mode | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.2 s | 0 | 0 ms |
| `/servicios/asesoria/tributaria` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| `/contacto` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |
| `/encuentre-su-servicio` | mobile | 100 | 100 | 100 | 100 | 0.8 s | 0 | 0 ms |

These are lab numbers from localhost with no network latency, no real GTM container and no photography. They show there is no structural performance problem; they are not field Core Web Vitals. Re-measure on the deployed site.

### Issues found during validation and fixed

- Logo link's accessible name did not contain its visible text (axe `label-content-name-mismatch`).
- Social image missing from pages that define their own Open Graph data.
- Contact page layout shift (CLS 0.30) caused by a loading placeholder for the form; the form is now part of the static HTML.
- Browser-reported CSP violation from the validation library probing `eval`; the probe is disabled.

## What was verified, by requirement

| Requirement | Evidence |
|---|---|
| All routes in the information architecture exist | Build output; navigation and SEO e2e tests |
| Approved palette and typography via tokens | `packages/design-tokens/theme.css`; no hex values in components except the generated social image and the theme-color meta |
| Service pages contain every required section | `navigation.spec.ts` for all 8 services |
| Service finder: progress, back, validation, result, configurable rules | `service-finder.spec.ts`; 480 answer combinations covered in unit tests |
| Form: client and server validation, loading, error, success, no duplicates | `lead-form.spec.ts`; `tests/unit/lead.test.ts` |
| No simulated success | Handler returns 503 without a submitter (unit); form replaced by a notice when unconfigured |
| Analytics events, no duplicates, no personal data, consent, configuration | `analytics.spec.ts`, `lead-form.spec.ts`, `tests/unit/analytics.test.ts` |
| Unique titles and descriptions, canonical, one H1, heading order, JSON-LD, robots, sitemap | `seo.spec.ts` |
| Security headers, cross-site and malformed requests rejected | `seo.spec.ts`, `lead-form.spec.ts` (API) |
| No secrets committed | Only `.env.example` with empty values; test configuration uses obvious placeholders |

## Not verified (remaining risk)

| Item | Why | Who can verify |
|---|---|---|
| Real email delivery | No provider account or key. The Resend adapter was never called against the real API; e2e tests mock the endpoint, unit tests inject a fake submitter | NEXUS, after creating the account and verifying the sender domain |
| GA4 receiving events; `page_view` behaviour | No GTM container or GA4 property. Tests block requests to Google and assert the dataLayer only | Whoever owns the NEXUS GTM and GA4 accounts, with DebugView |
| AWS Amplify deployment and `amplify.yml` | No infrastructure was provisioned | After the first Amplify build |
| CI workflow | Never run on GitHub (nothing was pushed) | First pull request |
| Screen readers, physical devices, 200% zoom | Need a person and hardware | Manual QA |
| Browsers other than Chromium | Only Chromium was installed | Add Firefox and WebKit projects to Playwright or test manually |
| Durable rate limiting | In-memory limiter only | Add a WAF rule in production |
| Field Core Web Vitals | Requires real traffic | Search Console or GA4 after launch |

## Deviations from the brief and the plan

- **npm instead of pnpm**, at the owner's request; there is no `pnpm-workspace.yaml`.
- **ESLint 9 instead of 10.** ESLint 10 fails peer dependency resolution with the plugins bundled in `eslint-config-next` 16.5. npm prints a deprecation notice for ESLint 9 on install.
- **TypeScript 6.0 instead of 7.** `typescript-eslint` and `eslint-config-next` do not support TypeScript 7 yet.
- **Resend instead of Amazon SES** for the first email adapter, because it needs no SDK. The plan had proposed SES; the choice was left open. See decision 0003.
- **Blog link hidden** from the navigation while there are no articles (the brief lists Blog in the header). The `/blog` page exists with an empty state and is `noindex`.
- **No photography.** The hero uses a brand panel with the slogan.
- **No `docs/database`** directory: there is no database.
- **Commits** are grouped as foundation, website, tests and documentation instead of one per phase, because the phases overlapped in the same files.
- `consultation_start` and `generate_lead` carry `customer_segment` and service context in addition to the minimum in the brief, to answer "which services and segments convert".

## Skill recommendations

Applied from `product-design`: task-first hierarchy; one primary action with a single label; explicit journey states; hand-off design for WhatsApp; focus colour per background with measured contrast; motion as feedback only; a brief with testable acceptance criteria reported as verified or pending.

Applied from `product-analytics`: every event tied to a decision; intent, completed action and outcome kept separate; one link builder and one delegated listener for WhatsApp; a single configuration point that does nothing when unset; duplicate and personal-data safeguards; four evidence levels with pending cells stated.

Adapted or declined:

- Persistent mobile action bar: declined (would cover finder and form controls).
- "Offer first" headline: adapted (approved headline kept; the offer is in the supporting line and the next section).
- Track completed transactions on the server: adapted (server confirms, browser emits with a server-generated reference).
- "Do not add a tag manager unless asked": not applicable (GTM and GA4 are specified).
- Delegated listener's known under-count of middle-clicks: improved by also listening to `auxclick`.
