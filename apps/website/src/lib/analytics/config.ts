/**
 * Single configuration point for analytics.
 *
 * Two ways to connect Google Analytics 4, chosen by environment variable:
 * - `NEXT_PUBLIC_GA_MEASUREMENT_ID` (G-XXXXXXXXXX): the site loads GA4
 *   directly and sends each event itself. No tag manager to configure.
 * - `NEXT_PUBLIC_GTM_ID` (GTM-XXXXXXX): the site loads Google Tag Manager
 *   and pushes events to its dataLayer; tags are configured in GTM.
 * When both are set, GTM is used so that events are never counted twice.
 *
 * When neither is valid, nothing loads and tracking is a no-op, so local
 * and preview environments never pollute production data.
 */

const GTM_ID_PATTERN = /^GTM-[A-Z0-9]{4,}$/;
const GA_ID_PATTERN = /^G-[A-Z0-9]{6,}$/;

const rawGtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";
const rawGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ?? "";

const gtmId = GTM_ID_PATTERN.test(rawGtmId) ? rawGtmId : null;
const gaId = !gtmId && GA_ID_PATTERN.test(rawGaId) ? rawGaId : null;

export const analyticsConfig = {
  gtmId,
  gaId,
  mode: gtmId ? "gtm" : gaId ? "ga4" : null,
  enabled: gtmId !== null || gaId !== null,
} as const;
