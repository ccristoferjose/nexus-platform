# Pending business information

Nothing below was provided, so none of it is published. Each item has a single place to fill in.

| Item | Where | Effect while missing |
|---|---|---|
| Phone | `config/business.ts` `contact.phone` | Not shown; absent from structured data |
| Email | `config/business.ts` `contact.email` | Not shown |
| Street address | `config/business.ts` `location.streetAddress` | Only "San José Pinula, Guatemala" shown |
| Opening hours | `config/business.ts` `openingHours` | Not shown |
| Social profiles | `config/business.ts` `social` | Not shown |
| The four elements NEXUS links (brand philosophy) | Not in the site | The proposal mentions them without listing them, so the section is not published |
| Professional credentials | `config/business.ts` `about.qualifications` | Section omitted |
| Approval of the privacy policy | `approvals.privacyPolicy` | Draft notice, `noindex`, not in sitemap |
| Logo files | `public/brand`, `components/layout/Logo.tsx` | Typographic lockup |
| Photography | Hero panel in `app/(marketing)/page.tsx` | Brand panel with slogan |
| Blog articles (verified author and date) | `content/blog.ts` | Blog hidden from navigation, homepage and sitemap |
| GA4 measurement id (or GTM container) | `NEXT_PUBLIC_GA_MEASUREMENT_ID` (or `NEXT_PUBLIC_GTM_ID`) | Analytics disabled |
| Email provider account and verified sender | server variables | Form replaced by a notice |

## Content that needs professional review before launch

All service descriptions and FAQs were written for this build. They avoid rates, deadlines and regime rules on purpose, but they describe the firm's services and should be reviewed by NEXUS. The commitments listed on the About page are derived from the stated value proposition and also need confirmation.
