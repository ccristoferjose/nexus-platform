import { randomInt } from "node:crypto";
import { fieldErrorsFrom, leadRequestSchema, leadSchema, type LeadResponse } from "../schema";
import type { RateLimiter } from "./rate-limit";
import type { LeadSubmitter } from "./submitter";

/** Submissions faster than this are treated as automated. */
export const MIN_FILL_TIME_MS = 3000;

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Opaque, non-personal reference shown to the visitor and used to deduplicate. */
export function createLeadReference(): string {
  let code = "";
  for (let i = 0; i < 8; i += 1) code += REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)];
  return `NX-${code}`;
}

export interface LeadHandlerDependencies {
  /** `null` when no delivery mechanism is configured. */
  submitter: LeadSubmitter | null;
  rateLimiter: RateLimiter;
  /** Remembers processed submission ids so a retry never delivers twice. */
  processed: Map<string, string>;
  createReference?: () => string;
  /** Receives a non-personal description of delivery failures. */
  logError?: (message: string) => void;
}

export interface LeadHandlerResult {
  status: 200 | 400 | 429 | 502 | 503;
  body: LeadResponse;
}

const MAX_REMEMBERED_SUBMISSIONS = 2000;

/**
 * Processes one lead request. Success is reported only after the
 * submitter confirms delivery.
 */
export async function handleLead(
  payload: unknown,
  clientKey: string,
  deps: LeadHandlerDependencies,
): Promise<LeadHandlerResult> {
  if (!deps.submitter) {
    return { status: 503, body: { ok: false, error: "not_configured" } };
  }

  if (!deps.rateLimiter.check(clientKey)) {
    return { status: 429, body: { ok: false, error: "rate_limited" } };
  }

  const parsed = leadRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      status: 400,
      body: { ok: false, error: "invalid", fieldErrors: fieldErrorsFrom(parsed.error) },
    };
  }

  const { submissionId, elapsedMs } = parsed.data;
  // Re-parsing with the lead schema strips the anti-abuse metadata.
  const lead = leadSchema.parse(parsed.data);

  if (elapsedMs < MIN_FILL_TIME_MS) {
    return { status: 400, body: { ok: false, error: "rejected" } };
  }

  const previous = deps.processed.get(submissionId);
  if (previous) {
    return { status: 200, body: { ok: true, reference: previous } };
  }

  const reference = (deps.createReference ?? createLeadReference)();
  try {
    await deps.submitter.submit({ ...lead, reference });
  } catch (error) {
    // Log the failure reason only; never the lead's contents.
    deps.logError?.(error instanceof Error ? error.message : "Unknown delivery error");
    return { status: 502, body: { ok: false, error: "delivery_failed" } };
  }

  if (deps.processed.size >= MAX_REMEMBERED_SUBMISSIONS) {
    const oldest = deps.processed.keys().next().value;
    if (oldest !== undefined) deps.processed.delete(oldest);
  }
  deps.processed.set(submissionId, reference);

  return { status: 200, body: { ok: true, reference } };
}
