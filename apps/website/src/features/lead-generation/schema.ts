import { z } from "@/lib/validation/zod";
import { customerSegments } from "@/content/segments";
import { services } from "@/content/services";

/**
 * Lead validation shared by the browser (usability) and the server
 * (security). The form collects only what is needed to answer an inquiry.
 */

export const CUSTOMER_TYPE_OTHER = "otro";

export const customerTypeOptions = [
  ...customerSegments.map((segment) => ({ value: segment.id as string, label: segment.name })),
  { value: CUSTOMER_TYPE_OTHER, label: "Otro" },
];

const customerTypeValues = customerTypeOptions.map((o) => o.value) as [string, ...string[]];
const serviceIds = services.map((service) => service.id as string) as [string, ...string[]];

export const LEAD_LIMITS = { name: 120, email: 254, phone: 30, message: 2000 } as const;

export const leadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ingrese su nombre completo.")
    .max(LEAD_LIMITS.name, "El nombre es demasiado largo."),
  email: z
    .string()
    .trim()
    .max(LEAD_LIMITS.email, "El correo electrónico es demasiado largo.")
    .pipe(z.email("Ingrese un correo electrónico válido, por ejemplo nombre@dominio.com.")),
  phone: z
    .string()
    .trim()
    .max(LEAD_LIMITS.phone, "El teléfono es demasiado largo.")
    .regex(/^(\+?[\d\s()-]{8,})?$/, "Ingrese un teléfono válido, solo con números."),
  customerType: z.enum(customerTypeValues, "Seleccione el tipo de cliente."),
  /** Empty string means "not sure yet". */
  service: z.union([z.literal(""), z.enum(serviceIds)], "Seleccione un servicio de la lista."),
  message: z
    .string()
    .trim()
    .min(10, "Describa brevemente lo que necesita (al menos 10 caracteres).")
    .max(LEAD_LIMITS.message, `El mensaje no puede superar ${LEAD_LIMITS.message} caracteres.`),
});

export type Lead = z.infer<typeof leadSchema>;
export type LeadField = keyof Lead;
export type LeadFieldErrors = Partial<Record<LeadField, string>>;

/** What the browser sends: the lead plus anti-abuse metadata. */
export const leadRequestSchema = leadSchema.extend({
  /** Client-generated id that makes retries and double clicks idempotent. */
  submissionId: z.uuid(),
  /** Milliseconds between rendering the form and submitting it. */
  elapsedMs: z.number().int().nonnegative(),
  /** Honeypot: hidden from people, must stay empty. */
  website: z.string().max(0),
});

export type LeadRequest = z.infer<typeof leadRequestSchema>;

/** First error message per field, for display next to the control. */
export function fieldErrorsFrom(error: z.ZodError): LeadFieldErrors {
  const errors: LeadFieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && field in leadSchema.shape && !(field in errors)) {
      errors[field as LeadField] = issue.message;
    }
  }
  return errors;
}

export type LeadErrorCode =
  | "invalid"
  | "rejected"
  | "rate_limited"
  | "not_configured"
  | "delivery_failed"
  | "network";

export type LeadResponse =
  | { ok: true; reference: string }
  | { ok: false; error: LeadErrorCode; fieldErrors?: LeadFieldErrors };
