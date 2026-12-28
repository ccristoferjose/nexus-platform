import { z } from "@/lib/validation/zod";
import { customerSegments } from "@/content/segments";
import { serviceCategories, services } from "@/content/services";

/**
 * Event taxonomy. One name per semantic event; every parameter is a
 * controlled categorical value. Free text, contact details and raw
 * questionnaire answers can never be expressed with these schemas.
 *
 * `page_view` is intentionally absent: GA4 enhanced measurement (page
 * load plus browser-history changes) is its single source of truth.
 * See docs/analytics/measurement-plan.md.
 */

export const PLACEMENTS = [
  "header",
  "mobile_menu",
  "hero",
  "home_section",
  "cta_band",
  "service_page",
  "category_page",
  "services_page",
  "finder_page",
  "finder_result",
  "contact_page",
  "footer",
  "floating",
] as const;
export type Placement = (typeof PLACEMENTS)[number];

export const RECOMMENDATION_TYPES = [
  "accounting_small_taxpayer",
  "accounting_individual",
  "accounting_corporate",
  "financial_advisory",
  "tax_advisory",
  "administrative",
  "personalized_consultation",
] as const;
export type RecommendationType = (typeof RECOMMENDATION_TYPES)[number];

export const FORM_TYPES = ["consultation"] as const;
export type FormType = (typeof FORM_TYPES)[number];

const serviceCategory = z.enum(serviceCategories.map((c) => c.slug) as [string, ...string[]]);
const serviceType = z.enum(services.map((s) => s.analyticsId) as [string, ...string[]]);
const customerSegment = z.enum(customerSegments.map((s) => s.id) as [string, ...string[]]);
const placement = z.enum(PLACEMENTS);
/** Opaque server-generated reference, used only to deduplicate leads. */
const leadReference = z.string().regex(/^NX-[A-Z0-9]{8}$/);

const serviceContext = {
  service_category: serviceCategory.optional(),
  service_type: serviceType.optional(),
};

export const eventSchemas = {
  service_view: z.strictObject({
    service_category: serviceCategory,
    service_type: serviceType,
  }),
  service_finder_start: z.strictObject({ placement }),
  service_finder_complete: z.strictObject({
    recommendation_type: z.enum(RECOMMENDATION_TYPES),
    customer_segment: customerSegment.optional(),
  }),
  whatsapp_click: z.strictObject({ placement, ...serviceContext }),
  consultation_start: z.strictObject({
    form_type: z.enum(FORM_TYPES),
    ...serviceContext,
  }),
  generate_lead: z.strictObject({
    form_type: z.enum(FORM_TYPES),
    lead_reference: leadReference,
    customer_segment: customerSegment.optional(),
    ...serviceContext,
  }),
} as const;

export type AnalyticsEventName = keyof typeof eventSchemas;
export type AnalyticsEventParams<N extends AnalyticsEventName> = z.input<(typeof eventSchemas)[N]>;

export interface AnalyticsEventPayload {
  event: AnalyticsEventName;
  page_path: string;
  [parameter: string]: string;
}

/** Path only: query strings and fragments never reach analytics. */
export function sanitizePagePath(path: string): string {
  const clean = path.split(/[?#]/)[0] ?? "/";
  return clean.startsWith("/") ? clean : `/${clean}`;
}

/**
 * Builds a validated dataLayer payload, or `null` when the parameters do
 * not match the event specification (the event is then dropped).
 */
export function buildEvent<N extends AnalyticsEventName>(
  name: N,
  params: AnalyticsEventParams<N>,
  pagePath: string,
): AnalyticsEventPayload | null {
  const schema = eventSchemas[name] as z.ZodType<Record<string, string | undefined>>;
  const result = schema.safeParse(params);
  if (!result.success) return null;

  const payload: AnalyticsEventPayload = { event: name, page_path: sanitizePagePath(pagePath) };
  for (const [key, value] of Object.entries(result.data)) {
    if (value !== undefined) payload[key] = value;
  }
  return payload;
}
