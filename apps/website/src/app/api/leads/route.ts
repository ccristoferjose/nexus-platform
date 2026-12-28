import { NextResponse, type NextRequest } from "next/server";
import { createEmailSubmitter } from "@/features/lead-generation/server/email-submitter";
import { handleLead } from "@/features/lead-generation/server/handle-lead";
import { createRateLimiter } from "@/features/lead-generation/server/rate-limit";
import type { LeadResponse } from "@/features/lead-generation/schema";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 10_000;

// Module state lives per server instance (best-effort on serverless).
const rateLimiter = createRateLimiter(5, 10 * 60 * 1000);
const processed = new Map<string, string>();

function json(body: LeadResponse, status: number) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function clientKey(request: NextRequest): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

/** Rejects cross-site form posts; same-origin and non-browser clients pass. */
function isCrossOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}

export async function POST(request: NextRequest) {
  if (isCrossOrigin(request)) return json({ ok: false, error: "rejected" }, 400);

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return json({ ok: false, error: "invalid" }, 400);

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }

  const result = await handleLead(payload, clientKey(request), {
    submitter: createEmailSubmitter(),
    rateLimiter,
    processed,
    logError: (message) => console.error(`[leads] Delivery failed: ${message}`),
  });
  return json(result.body, result.status);
}
