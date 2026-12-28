import type { LeadRequest, LeadResponse } from "./schema";

/**
 * Client-side submission boundary. The form depends only on this function,
 * so the endpoint can later point to the platform API (api.nexuscf.gt)
 * without touching the interface.
 */
const LEADS_ENDPOINT = "/api/leads";

export async function submitLead(request: LeadRequest): Promise<LeadResponse> {
  try {
    const response = await fetch(LEADS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    const body = (await response.json().catch(() => null)) as LeadResponse | null;

    if (response.ok && body?.ok && typeof body.reference === "string") return body;
    if (body && !body.ok && typeof body.error === "string") return body;
    return { ok: false, error: "delivery_failed" };
  } catch {
    return { ok: false, error: "network" };
  }
}
