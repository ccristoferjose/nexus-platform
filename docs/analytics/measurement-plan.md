# Measurement plan: NEXUS website customer acquisition

> Update (27 December 2026): WhatsApp (+502 5351 2138) is now the primary contact action, so `whatsapp_click` is the main conversion signal alongside `generate_lead`; mark both as key events. A `floating` placement was added. The site can also send events straight to GA4 with `NEXT_PUBLIC_GA_MEASUREMENT_ID`, with no GTM container; the GTM instructions below apply only if `NEXT_PUBLIC_GTM_ID` is used. Verified locally with a test id: nothing is requested before consent; after acceptance the site queues consent, configuration, `service_view` and one `whatsapp_click` per click with its placement. Receipt in GA4 (level 3) is still pending the real property. A `whatsapp_click` is intent to contact: it cannot show that a message was sent.

Produced with the `product-analytics` skill as a reference. Core principle: measure what informs a business decision, not everything that can be measured.

## Questions and decisions

| Question | Decision it informs |
|---|---|
| How do visitors discover NEXUS? | Where to invest effort: search content, local listing, referrals, social |
| Which services generate the most interest and inquiries? | Which services to feature, expand or explain better |
| Which customer segments engage? | Which audience the copy and content should address first |
| Is the service finder used and completed? | Keep, simplify or remove it |
| Which contact channel do visitors prefer? | How to staff the form inbox versus WhatsApp |
| Where do visitors abandon the consultation? | Shorten or reword the form |

## Primary metric

**Lead conversion rate** = sessions with `generate_lead` ÷ all sessions, per session, reviewed monthly, segmented by default channel group, device category and `service_category`.

Supporting rates (same window and segments):

- Service finder initiation rate = sessions with `service_finder_start` ÷ sessions.
- Service finder completion rate = `service_finder_complete` ÷ `service_finder_start`.
- Form completion rate = `generate_lead` ÷ `consultation_start`.
- WhatsApp intent rate = sessions with `whatsapp_click` ÷ sessions.

Guardrail: inquiries reported by the firm as spam or irrelevant, as a share of leads (collected manually until a CRM exists).

## Funnel

| Step | Event | Level | Tracked where | Observable by the site? |
|---|---|---|---|---|
| Website discovery | `page_view` (+ GA4 acquisition) | Engagement | GA4 enhanced measurement | Yes |
| Service exploration | `service_view` | Engagement | Client | Yes |
| Guided discovery | `service_finder_start`, `service_finder_complete` | Engagement | Client | Yes |
| Contact intent | `consultation_start`, `whatsapp_click` | Intent | Client | Yes, intent only |
| Submitted inquiry | `generate_lead` | Completed action | Client, after the server confirms delivery | Yes |
| Qualified prospect | none | Outcome | Firm (manual or CRM) | **No: unmeasured** |
| Paying customer | none | Outcome | Firm (manual or CRM) | **No: unmeasured** |

A WhatsApp click shows that a visitor tried to open the chat. It does not prove that a message was sent. The last two steps happen outside the website; until a CRM or a manual log exists they are reported as unmeasured. The lead reference (`NX-XXXXXXXX`) shown to the visitor and included in the email is the non-personal key to join them later.

## Event specification

All events are pushed to the GTM `dataLayer` by `apps/website/src/lib/analytics/tracking.ts`. Every payload also carries `page_path` (path only, no query string). Schemas live in `lib/analytics/events.ts`; payloads that do not match are dropped.

| Event | Trigger (source of truth) | Parameters | Must not fire | Dedupe |
|---|---|---|---|---|
| `page_view` | GA4 enhanced measurement: page load and browser-history change. **Not pushed by the site.** | GA4 defaults | A second manual page-view tag | Single source |
| `service_view` | An individual service page is displayed (`TrackServiceView` mounts) | `service_category`, `service_type` | Category, listing or other pages | Identical payload within 1 s dropped |
| `service_finder_start` | First answer selected in the questionnaire | `placement` | Viewing the finder page without answering; later answers | Once per page load |
| `service_finder_complete` | A recommendation is displayed | `recommendation_type`, `customer_segment` | Returning to a question; restarting | Identical payload within 1 s dropped |
| `whatsapp_click` | Click or middle-click on any link starting with `https://wa.me/` (one delegated listener) | `placement`, `service_category`?, `service_type`? | Other outbound links | Identical payload within 1 s dropped |
| `consultation_start` | First focus inside the consultation form | `form_type`, `service_category`?, `service_type`? | Page view of the contact page; later focus | Once per page load |
| `generate_lead` | `POST /api/leads` returned success, meaning the delivery provider accepted the inquiry | `form_type`, `lead_reference`, `customer_segment`?, `service_category`?, `service_type`? | Validation errors, rejected, rate-limited or failed submissions; retries of the same submission | By `lead_reference` |

### Parameter values

| Parameter | Allowed values |
|---|---|
| `service_category` | `contabilidad`, `asesoria`, `gestiones` |
| `service_type` | `contabilidad_pequenos_contribuyentes`, `contabilidad_personas_individuales`, `contabilidad_sociedades_anonimas`, `asesoria_financiera`, `asesoria_tributaria`, `gestiones_inscripcion_pequenos_contribuyentes`, `gestiones_actualizacion_nit`, `gestiones_otros_tramites` |
| `customer_segment` | `pequenos_contribuyentes`, `personas_individuales`, `emprendedores`, `sociedades_anonimas` |
| `placement` | `header`, `mobile_menu`, `hero`, `home_section`, `cta_band`, `service_page`, `category_page`, `services_page`, `finder_page`, `finder_result`, `contact_page`, `footer` |
| `form_type` | `consultation` |
| `recommendation_type` | `accounting_small_taxpayer`, `accounting_individual`, `accounting_corporate`, `financial_advisory`, `tax_advisory`, `administrative`, `personalized_consultation` |
| `lead_reference` | `NX-` followed by 8 characters, generated by the server; identifies a request, not a person |
| `page_path` | URL path |

### Personal data rules

Never sent: names, emails, phone numbers, NIT, message text, raw questionnaire answers, the WhatsApp URL (it contains the firm's number and message text), query strings. The schemas are strict: an unknown parameter makes the whole event invalid, so a stray field cannot leak. `customer_segment` in `service_finder_complete` is derived from answers into four fixed categories; the individual answers are not sent.

## Consent and loading

- `NEXT_PUBLIC_GTM_ID` empty or malformed: nothing loads, no banner, `track()` does nothing.
- Configured, visitor undecided: banner shown, GTM not loaded, events held in memory (max 20, never persisted).
- Accepted: Consent Mode default is pushed (`analytics_storage: granted`, advertising signals denied), GTM loads once, held events are sent.
- Rejected: held events are discarded, GTM is not loaded, nothing is sent. The choice is stored in `localStorage` (`nexus_analytics_consent`) and can be changed on the privacy page.

Trade-off: visitors who never answer the banner are not measured, so traffic is under-counted. This was chosen over loading GTM before consent.

## GTM and GA4 configuration (to be done in the NEXUS accounts)

Not created by this project; no external configuration was published.

**GA4 property**

- Enhanced measurement: page views on, including "Page changes based on browser history events". Do not add a second page-view trigger in GTM.
- Custom dimensions (event scope): `service_category`, `service_type`, `customer_segment`, `placement`, `form_type`, `recommendation_type`. Do not register `lead_reference` as a dimension (high cardinality); it is for deduplication and debugging.
- Key event: **`generate_lead` only.** `whatsapp_click` and `consultation_start` are intent and stay ordinary events.
- Exclude internal traffic (office IP) with a data filter.

**GTM container**

| Type | Name | Setting |
|---|---|---|
| Variables (Data Layer, version 2) | `dlv - service_category`, `dlv - service_type`, `dlv - customer_segment`, `dlv - placement`, `dlv - form_type`, `dlv - recommendation_type`, `dlv - lead_reference`, `dlv - page_path` | Variable name equals the parameter name |
| Trigger (Custom Event) | `ce - nexus events` | Event name matches regex `^(service_view|service_finder_start|service_finder_complete|whatsapp_click|consultation_start|generate_lead)$` |
| Tag | `GA4 - Config` (Google tag) | Trigger: Initialization, all pages. Requires `analytics_storage` |
| Tag | `GA4 - Event` | Event name `{{Event}}`; parameters mapped from the variables above; trigger `ce - nexus events` |

Do not add GTM's own click or form triggers for WhatsApp or the form: the site already emits those events, and a second source would double count.

## Verification

Evidence levels: 1 instrumented in code, 2 emitted by the running app, 3 received by GA4, 4 business outcome confirmed.

| Event | 1. Code | 2. Emitted | 3. Received | 4. Outcome | Evidence / who can check |
|---|---|---|---|---|---|
| `page_view` | n/a (GA4) | Pending | Pending | Pending | Needs the real GTM and GA4 setup; check in GA4 DebugView that one `page_view` fires per navigation |
| `service_view` | Yes | Yes | Pending | Pending | `tests/e2e/analytics.spec.ts`: exactly one per service page, one more after client navigation, none on other pages |
| `service_finder_start` | Yes | Yes | Pending | Pending | `tests/e2e/service-finder.spec.ts`: exact payload, fired once |
| `service_finder_complete` | Yes | Yes | Pending | Pending | Same test: exact payload |
| `whatsapp_click` | Yes | Yes | Pending | Pending | `analytics.spec.ts`: one event per click with placement and service, number absent |
| `consultation_start` | Yes | Yes | Pending | Pending | `tests/e2e/lead-form.spec.ts`: once, also after validation errors |
| `generate_lead` | Yes | Yes (server response mocked) | Pending | Pending | `lead-form.spec.ts`: absent while pending, absent on failure, exactly one on success and after a retry |
| Consent and configuration | Yes | Yes | n/a | n/a | `analytics.spec.ts`, `tests/unit/analytics.test.ts`: nothing before consent, nothing when rejected or unconfigured |
| No personal data | Yes | Yes | Pending | n/a | `lead-form.spec.ts` searches the whole dataLayer for the typed values; unit tests reject unknown parameters |

Level 3 needs access to the NEXUS GTM container and GA4 property (DebugView, Realtime). Level 4 needs lead outcomes from the firm.

## Known gaps

- Level 2 for `generate_lead` used a mocked server response; real delivery through the email provider was not exercised (no credentials).
- WhatsApp links opened by long-press, copied, or opened from the context menu are not counted.
- Visitors who ignore the consent banner are not measured.
- Qualified prospects and customers are unmeasured.
- No test or internal traffic exclusion exists until the GA4 filter is configured.
