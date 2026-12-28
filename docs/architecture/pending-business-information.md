# Pending business information

Nothing below was provided, so none of it is published. Each item has a single place to fill in.

| Item | Where | Effect while missing |
|---|---|---|
| Phone | `config/business.ts` `contact.phone` | Not shown; absent from structured data |
| Email | `config/business.ts` `contact.email` | Not shown |
| WhatsApp number | `NEXT_PUBLIC_WHATSAPP_NUMBER` | WhatsApp links hidden |
| Street address | `config/business.ts` `location.streetAddress` | Only "San José Pinula, Guatemala" shown |
| Opening hours | `config/business.ts` `openingHours` | Not shown |
| Social profiles | `config/business.ts` `social` | Not shown |
| Mission, vision, values | `config/business.ts` `about` | Sections omitted; page shows a draft notice and is `noindex` |
| Professional credentials | `config/business.ts` `about.qualifications` | Section omitted |
| Approval of the About page | `approvals.aboutPage` | `noindex`, not in sitemap |
| Approval of the privacy policy | `approvals.privacyPolicy` | Draft notice, `noindex`, not in sitemap |
| Logo files | `public/brand`, `components/layout/Logo.tsx` | Typographic lockup |
| Photography | Hero panel in `app/(marketing)/page.tsx` | Brand panel with slogan |
| Blog articles (verified author and date) | `content/blog.ts` | Blog hidden from navigation, homepage and sitemap |
| GTM container | `NEXT_PUBLIC_GTM_ID` | Analytics disabled |
| Email provider account and verified sender | server variables | Form replaced by a notice |

## Content that needs professional review before launch

All service descriptions and FAQs were written for this build. They avoid rates, deadlines and regime rules on purpose, but they describe the firm's services and should be reviewed by NEXUS. The commitments listed on the About page are derived from the stated value proposition and also need confirmation.
