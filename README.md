# nexus-platform

Digital platform for **NEXUS Contabilidad & Finanzas** (San José Pinula, Guatemala). This first phase contains the public commercial website; the repository is organised so a client portal, an admin application and an API can be added later as independently deployable apps.

## Structure

```text
apps/
  website/            Next.js commercial website (@nexus/website)
packages/
  design-tokens/      Strategic Confidence tokens as a Tailwind CSS v4 theme
  ui/                 React primitives shared across apps (Button, Container, form fields)
  eslint-config/      Shared ESLint flat configs
  typescript-config/  Shared tsconfig bases
docs/                 Architecture, decisions, analytics, deployment, validation
```

## Requirements

- Node.js 22.12 or newer (developed on 24)
- npm 11 (workspaces; pinned in `packageManager`)

## Getting started

```bash
npm install
cp apps/website/.env.example apps/website/.env.local   # optional, see below
npm run dev                                            # http://localhost:3000
```

The site runs with no environment variables. In that state WhatsApp links are hidden, analytics is off and the consultation form is replaced by a notice (it never pretends to send).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint in every workspace |
| `npm run typecheck` | TypeScript in every workspace |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end, accessibility and SEO tests (Playwright; builds first). Run `npx playwright install chromium` once. |

## Environment variables

Defined and documented in [`apps/website/.env.example`](apps/website/.env.example).

| Variable | Scope | Required | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | production | Canonical origin for metadata, sitemap and structured data |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | public | optional | Google Analytics 4 measurement id (`G-…`). The site loads GA4 and sends events itself |
| `NEXT_PUBLIC_GTM_ID` | public | optional | Alternative: Google Tag Manager container. Used instead of the measurement id when both are set. Both empty disables analytics entirely |
| `NEXT_PUBLIC_STATIC_EXPORT` | public | optional | `true` builds plain files into `apps/website/out/` for static hosts (GitHub Pages). No lead API and no security headers in that mode |
| `NEXT_PUBLIC_BASE_PATH` | public | optional | Empty at a domain root; `/<repo-name>` for a GitHub Pages project site |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | public | optional | Overrides the firm's WhatsApp number (digits only). Empty uses the number in `src/config/business.ts` |
| `CONTACT_RECIPIENT_EMAIL` | server | for the form | Inbox that receives inquiries |
| `CONTACT_SENDER_EMAIL` | server | for the form | Verified sender of the email provider |
| `EMAIL_PROVIDER_API_KEY` | server | for the form | Resend API key |

`NEXT_PUBLIC_*` values are inlined at build time, and the contact page decides at build time whether the form is available, so set all variables before building.

## Editing content

Content is typed data under `apps/website/src`:

- `config/business.ts`: contact details, hours, social links, mission, vision, values, credentials and publication approvals. Unconfirmed values are `null` and are not rendered.
- `content/services.ts`: categories and services (each service generates its own page).
- `content/segments.ts`, `content/faqs.ts`, `content/process.ts`: homepage content.
- `content/blog.ts`: articles. The blog link, homepage section and sitemap entries appear once the first article exists.
- `features/service-finder/rules.ts`: questionnaire recommendation rules.

## Documentation

- [Architecture overview](docs/architecture/overview.md)
- [Product design brief](docs/architecture/design-brief.md)
- [Visual direction](docs/architecture/visual-direction.md)
- [Brand identity](docs/architecture/brand-identity.md)
- [Scrollytelling and motion](docs/architecture/motion.md)
- [Security and privacy](docs/architecture/security.md)
- [Pending business information](docs/architecture/pending-business-information.md)
- [Analytics measurement plan](docs/analytics/measurement-plan.md)
- [Deployment](docs/deployment.md)
- [Decision records](docs/decisions)
- [Validation report](docs/validation-report.md)
