# Architecture overview

## Principle

Design for scale, build only what the current phase needs. The repository is a monorepo so future applications share brand and tooling, but only the commercial website exists today.

## Monorepo

- **npm workspaces + Turborepo.** Workspaces are declared in the root `package.json`; Turborepo runs `build`, `lint`, `typecheck` and `test` across them with caching.
- **`@nexus/design-tokens`**: one CSS file, `theme.css`, holding the approved palette, typography scale, radii and layout widths in a Tailwind v4 `@theme static` block. Tailwind emits each token as a `:root` custom property (`--color-primary`, `--font-heading`...) and generates the utilities, so components never hardcode hex values.
- **`@nexus/ui`**: framework-agnostic React primitives (Button, `buttonClasses`, Container, Field, Input, Select, Textarea). It has no dependency on Next.js so a future portal or admin app can use it. It ships source; consuming apps transpile it (`transpilePackages`) and scan it for Tailwind classes (`@source`).
- **`@nexus/eslint-config`, `@nexus/typescript-config`**: shared lint and compiler settings.

Not created yet, by design: `apps/portal`, `apps/admin`, `apps/api`, `packages/types`, `packages/validation`, `packages/database`. The lead schema lives in the website until a second consumer exists; it is the natural first candidate for `@nexus/validation`.

## Website (`apps/website`)

```text
src/
  app/                    Routes (App Router)
    (marketing)/          Public pages
    api/leads/route.ts    The only server endpoint
    sitemap.ts, robots.ts, opengraph-image.tsx, not-found.tsx, error.tsx
  components/             layout/, sections/, services/ (site-specific, server components)
  config/                 site, business information, navigation
  content/                Typed content models and data
  features/
    service-finder/       questions, rules, pure recommend(), UI
    lead-generation/      shared schema, form, client submit boundary, server handler
  lib/
    analytics/            config, events, consent, tracking, provider
    seo/                  metadata and structured-data builders
    validation/           configured Zod instance
tests/unit, tests/e2e
```

### Rendering

Every page is prerendered at build time (static or SSG from `generateStaticParams`, with `dynamicParams = false` so unknown slugs return a real 404). `POST /api/leads` is the only dynamic route. Client components are limited to the navigation menus, the service finder, the lead form and the analytics provider.

### Content

Content is version-controlled TypeScript data with explicit models (`content/types.ts`). Pages read it through lookup functions, so replacing the data source with a CMS or the future API means reimplementing those functions, not the pages. Business facts live once in `config/business.ts` and feed the header, footer, contact page and structured data.

### Lead flow

```text
LeadForm ── submitLead() ──► POST /api/leads ── handleLead() ──► LeadSubmitter (email today)
 (client validation)          origin check, size cap       rate limit, schema, timing,
                                                           idempotency, delivery
```

Two replaceable boundaries: `submitLead()` in the browser (point it at `api.nexuscf.gt` later) and the `LeadSubmitter` interface on the server (email now; CRM or database later). Success is returned only after the submitter confirms delivery.

### SEO

`buildMetadata()` gives every page a unique title, description, canonical URL and social metadata. Structured data: `AccountingService` and `WebSite` on the homepage, `Service` on service pages, `BreadcrumbList` wherever breadcrumbs render, `BlogPosting` on articles. Only confirmed facts are emitted. Draft pages and the empty blog are `noindex` and excluded from the sitemap.

## Future platform

| Domain | App | Status |
|---|---|---|
| nexuscf.gt | `apps/website` | Built |
| app.nexuscf.gt | `apps/portal` | Future |
| admin.nexuscf.gt | `apps/admin` | Future |
| api.nexuscf.gt | `apps/api` | Future |

Private applications must define their own authentication, authorization, tenant isolation and analytics boundaries; nothing in the website assumes them.
