import { describe, expect, it, vi } from "vitest";
import { eventSchemas } from "@/lib/analytics/events";
import { leadRequestSchema, leadSchema } from "@/features/lead-generation/schema";
import {
  MIN_FILL_TIME_MS,
  createLeadReference,
  handleLead,
  type LeadHandlerDependencies,
} from "@/features/lead-generation/server/handle-lead";
import { createRateLimiter } from "@/features/lead-generation/server/rate-limit";

const validLead = {
  name: "Persona de Prueba",
  email: "persona@example.test",
  phone: "",
  customerType: "personas_individuales",
  service: "asesoria/tributaria",
  message: "Necesito orientación general sobre mi actividad.",
};

const validRequest = {
  ...validLead,
  submissionId: "3f2c1e4a-5b6d-4c7e-8f90-1a2b3c4d5e6f",
  elapsedMs: MIN_FILL_TIME_MS + 1000,
  website: "",
};

function deps(overrides: Partial<LeadHandlerDependencies> = {}): LeadHandlerDependencies {
  return {
    submitter: { submit: vi.fn().mockResolvedValue(undefined) },
    rateLimiter: createRateLimiter(5, 60_000),
    processed: new Map(),
    createReference: () => "NX-TEST2345",
    ...overrides,
  };
}

describe("leadSchema", () => {
  it("accepts a valid lead and trims text", () => {
    const result = leadSchema.parse({ ...validLead, name: "  Persona de Prueba  " });
    expect(result.name).toBe("Persona de Prueba");
  });

  it("allows an empty phone and an undecided service", () => {
    expect(leadSchema.safeParse({ ...validLead, phone: "", service: "" }).success).toBe(true);
  });

  it.each([
    ["name", "A"],
    ["email", "not-an-email"],
    ["email", "a@b"],
    ["phone", "abc"],
    ["customerType", ""],
    ["customerType", "unknown"],
    ["service", "contabilidad/inexistente"],
    ["message", "corto"],
    ["message", "x".repeat(2001)],
  ])("rejects an invalid %s (%s)", (field, value) => {
    const result = leadSchema.safeParse({ ...validLead, [field]: value });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0]?.path[0]).toBe(field);
  });

  it("rejects a filled honeypot", () => {
    expect(leadRequestSchema.safeParse({ ...validRequest, website: "http://spam" }).success).toBe(false);
  });
});

describe("handleLead", () => {
  it("delivers a valid lead once and returns its reference", async () => {
    const d = deps();
    const result = await handleLead(validRequest, "1.1.1.1", d);
    expect(result).toEqual({ status: 200, body: { ok: true, reference: "NX-TEST2345" } });
    expect(d.submitter!.submit).toHaveBeenCalledTimes(1);
    expect(d.submitter!.submit).toHaveBeenCalledWith({ ...validLead, reference: "NX-TEST2345" });
  });

  it("does not pass anti-abuse metadata to the submitter", async () => {
    const d = deps();
    await handleLead(validRequest, "1.1.1.1", d);
    const delivered = vi.mocked(d.submitter!.submit).mock.calls[0]![0];
    expect(delivered).not.toHaveProperty("website");
    expect(delivered).not.toHaveProperty("elapsedMs");
    expect(delivered).not.toHaveProperty("submissionId");
  });

  it("never reports success when no delivery mechanism is configured", async () => {
    const result = await handleLead(validRequest, "1.1.1.1", deps({ submitter: null }));
    expect(result.status).toBe(503);
    expect(result.body).toEqual({ ok: false, error: "not_configured" });
  });

  it("returns field errors for invalid input without delivering", async () => {
    const d = deps();
    const result = await handleLead({ ...validRequest, email: "nope" }, "1.1.1.1", d);
    expect(result.status).toBe(400);
    expect(result.body).toMatchObject({ ok: false, error: "invalid" });
    expect(result.body.ok === false && result.body.fieldErrors?.email).toBeTruthy();
    expect(d.submitter!.submit).not.toHaveBeenCalled();
  });

  it("rejects submissions that are too fast to be human", async () => {
    const d = deps();
    const result = await handleLead({ ...validRequest, elapsedMs: 200 }, "1.1.1.1", d);
    expect(result).toEqual({ status: 400, body: { ok: false, error: "rejected" } });
    expect(d.submitter!.submit).not.toHaveBeenCalled();
  });

  it("is idempotent for a repeated submission id", async () => {
    const d = deps();
    const first = await handleLead(validRequest, "1.1.1.1", d);
    const second = await handleLead(validRequest, "1.1.1.1", d);
    expect(second).toEqual(first);
    expect(d.submitter!.submit).toHaveBeenCalledTimes(1);
  });

  it("reports a delivery failure and allows a retry", async () => {
    const submit = vi.fn().mockRejectedValueOnce(new Error("provider down")).mockResolvedValue(undefined);
    const logError = vi.fn();
    const d = deps({ submitter: { submit }, logError });

    const failed = await handleLead(validRequest, "1.1.1.1", d);
    expect(failed).toEqual({ status: 502, body: { ok: false, error: "delivery_failed" } });
    expect(logError).toHaveBeenCalledWith("provider down");
    expect(JSON.stringify(logError.mock.calls)).not.toContain(validLead.email);

    const retried = await handleLead(validRequest, "1.1.1.1", d);
    expect(retried.status).toBe(200);
    expect(submit).toHaveBeenCalledTimes(2);
  });

  it("rate limits repeated requests from the same client", async () => {
    const d = deps({ rateLimiter: createRateLimiter(2, 60_000) });
    const send = (id: string) =>
      handleLead({ ...validRequest, submissionId: id }, "9.9.9.9", d);
    expect((await send("3f2c1e4a-5b6d-4c7e-8f90-1a2b3c4d5e61")).status).toBe(200);
    expect((await send("3f2c1e4a-5b6d-4c7e-8f90-1a2b3c4d5e62")).status).toBe(200);
    expect((await send("3f2c1e4a-5b6d-4c7e-8f90-1a2b3c4d5e63")).status).toBe(429);
    // Another client is unaffected.
    expect((await handleLead(validRequest, "8.8.8.8", d)).status).toBe(200);
  });
});

describe("createRateLimiter", () => {
  it("resets after the window", () => {
    const limiter = createRateLimiter(1, 1000);
    expect(limiter.check("k", 0)).toBe(true);
    expect(limiter.check("k", 500)).toBe(false);
    expect(limiter.check("k", 1000)).toBe(true);
  });
});

describe("createLeadReference", () => {
  it("produces references accepted by the generate_lead event", () => {
    for (let i = 0; i < 50; i += 1) {
      const result = eventSchemas.generate_lead.safeParse({
        form_type: "consultation",
        lead_reference: createLeadReference(),
      });
      expect(result.success).toBe(true);
    }
  });
});
