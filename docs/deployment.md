# Deployment

Target: AWS Amplify Hosting, connected to the GitHub repository, serving `apps/website` at `nexuscf.gt`.

**Status: prepared, not executed.** No AWS resources were created, no domain was configured and nothing was pushed or published. The Amplify build specification below has not been run on Amplify; treat the first deployment as its verification.

## What the site needs from hosting

- Node.js 22.12 or newer for build and runtime.
- Next.js server rendering support (Amplify Hosting compute, platform `WEB_COMPUTE`). All pages are prerendered; only `POST /api/leads` runs on demand.
- No database, queue or storage.

## Steps

1. In Amplify, create an app from the GitHub repository and choose the production branch.
2. Mark it as a monorepo with app root `apps/website` (Amplify sets `AMPLIFY_MONOREPO_APP_ROOT`). The repository's `amplify.yml` is picked up automatically.
3. Set the build image or `nvm use` so that Node.js 22 or newer is used.
4. Add the environment variables (see the README table). Add the three server-side email variables as secrets or environment variables for the production branch only.
5. Deploy, then attach the domain `nexuscf.gt` and `www` (redirect one to the other). Amplify issues the certificate and serves HTTPS.
6. After the first deployment, run the checks below.

## Environment separation

| Environment | Branch | `NEXT_PUBLIC_SITE_URL` | GTM | Email |
|---|---|---|---|---|
| Production | main | `https://nexuscf.gt` | Production container | Real inbox |
| Preview | other branches | Amplify branch URL | Empty | Empty or a test inbox |
| Local | none | default | Empty | Empty |

Preview environments should leave `NEXT_PUBLIC_GTM_ID` empty so they never send data to the production property. Consider enabling Amplify access control on previews so they are not indexed.

## Notes specific to this build

- `amplify.yml` writes the server-side variables into `.env.production` during the build. Amplify does not expose console environment variables to the Next.js server runtime by default, so this step is what makes `/api/leads` able to read them.
- The contact page decides at build time whether to show the form. Changing the email variables requires a new build.
- Security headers come from `next.config.ts`; no Amplify custom headers are needed.

## Post-deployment checks

- [ ] `https://nexuscf.gt/robots.txt` and `/sitemap.xml` show the production origin.
- [ ] Response headers include the CSP and HSTS.
- [ ] Submit a real inquiry: the email arrives, the page shows a reference, and a second identical click does not send twice.
- [ ] With the real GTM container: accept the banner and confirm in GA4 DebugView one `page_view` per navigation and each commercial event once.
- [ ] Add an AWS WAF rate-based rule for `/api/leads` (see security notes).
- [ ] Submit the sitemap in Google Search Console and create or claim the Google Business Profile.

## Continuous integration

`.github/workflows/ci.yml` runs lint, type checking, unit tests and the Playwright suite on pull requests and on pushes to `main`. Deployment itself is handled by Amplify's Git integration.

## GitHub Pages (static export)

`.github/workflows/deploy.yml` builds the site as static files and publishes it on every push to `main`, or manually from the Actions tab (Run workflow).

One-time setup in the repository: Settings → Pages → Build and deployment → Source: **GitHub Actions**.

| Setting | Where | Value |
|---|---|---|
| `NEXT_PUBLIC_STATIC_EXPORT` | workflow | `true` |
| `NEXT_PUBLIC_SITE_URL` | workflow | `https://www.nexuscfgt.com` (custom domain set in Settings → Pages) |
| `NEXT_PUBLIC_BASE_PATH` | workflow | empty (`/nexus-platform` only without a custom domain) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_WHATSAPP_NUMBER` | repository variables (Settings → Secrets and variables → Actions → Variables) | Optional. Unset: analytics off, the firm's WhatsApp number from `business.ts` |

For a custom domain, set the site URL to that domain and the base path to an empty string in the workflow, and add the domain under Settings → Pages.

What differs from the server deployment:

- **No consultation form.** The form needs `POST /api/leads`, which a static host cannot run. The contact page shows the WhatsApp panel and the "form not available" notice. The API lives in `route.server.ts`, which the export leaves out.
- **No security headers.** GitHub Pages cannot send the CSP, HSTS or frame headers defined in `next.config.ts`.
- **Trailing slashes.** Routes are emitted as `<route>/index.html`; canonical URLs and the sitemap follow.
- **robots.txt** is published under the base path, where crawlers do not read it on a project site.
- **Images** are pre-generated WebP files chosen by `src/lib/image-loader.ts` (both targets). After adding or replacing a photo run `npm run images --workspace @nexus/website` and commit `public/images/generated/` and `src/lib/image-manifest.json`.
- The build warns (without failing) when the published files contain placeholder values; at present the privacy page ("Contenido en revisión") and the blog ("Próximamente") trigger it.

Verified locally (27 December 2026): export build with the project base path, served from a static server, 17 pages crawled in Chromium with no failed requests, broken images or console errors. The workflow itself has not run on GitHub yet.
