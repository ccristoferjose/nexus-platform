/**
 * Single configuration point for analytics. When no valid GTM container id
 * is configured, nothing loads and tracking is a no-op, so local and
 * preview environments never pollute production data.
 */

const GTM_ID_PATTERN = /^GTM-[A-Z0-9]{4,}$/;

const rawGtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim() ?? "";

export const analyticsConfig = {
  gtmId: GTM_ID_PATTERN.test(rawGtmId) ? rawGtmId : null,
  get enabled(): boolean {
    return this.gtmId !== null;
  },
} as const;
