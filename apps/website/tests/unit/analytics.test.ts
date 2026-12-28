import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildEvent, sanitizePagePath } from "@/lib/analytics/events";

describe("buildEvent", () => {
  it("builds a payload with the page path and given parameters", () => {
    expect(
      buildEvent(
        "service_view",
        { service_category: "asesoria", service_type: "asesoria_tributaria" },
        "/servicios/asesoria/tributaria",
      ),
    ).toEqual({
      event: "service_view",
      page_path: "/servicios/asesoria/tributaria",
      service_category: "asesoria",
      service_type: "asesoria_tributaria",
    });
  });

  it("omits optional parameters that are not provided", () => {
    const payload = buildEvent("whatsapp_click", { placement: "footer" }, "/");
    expect(payload).toEqual({ event: "whatsapp_click", page_path: "/", placement: "footer" });
  });

  it("rejects values outside the controlled vocabulary", () => {
    expect(buildEvent("whatsapp_click", { placement: "sidebar" as never }, "/")).toBeNull();
    expect(
      buildEvent("service_view", { service_category: "asesoria", service_type: "free text" }, "/"),
    ).toBeNull();
  });

  it("rejects parameters that are not part of the specification (no personal data)", () => {
    const withEmail = { form_type: "consultation", email: "persona@example.test" } as never;
    expect(buildEvent("consultation_start", withEmail, "/contacto")).toBeNull();
    const withMessage = {
      form_type: "consultation",
      lead_reference: "NX-ABCD2345",
      message: "texto libre",
    } as never;
    expect(buildEvent("generate_lead", withMessage, "/contacto")).toBeNull();
  });

  it("requires a well-formed lead reference", () => {
    const params = { form_type: "consultation" as const, lead_reference: "persona@example.test" };
    expect(buildEvent("generate_lead", params, "/contacto")).toBeNull();
  });
});

describe("sanitizePagePath", () => {
  it("drops query strings and fragments", () => {
    expect(sanitizePagePath("/contacto?servicio=asesoria%2Ftributaria#form")).toBe("/contacto");
    expect(sanitizePagePath("/")).toBe("/");
  });
});

describe("track", () => {
  let store: Record<string, string>;

  function stubBrowser() {
    store = {};
    vi.stubGlobal("window", {
      location: { pathname: "/contacto" },
      localStorage: {
        getItem: (key: string) => store[key] ?? null,
        setItem: (key: string, value: string) => {
          store[key] = value;
        },
      },
    });
  }

  async function load(gtmId: string, gaId = "") {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_GTM_ID", gtmId);
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", gaId);
    const tracking = await import("@/lib/analytics/tracking");
    const consent = await import("@/lib/analytics/consent");
    return { ...tracking, ...consent };
  }

  const events = () =>
    ((window as unknown as { dataLayer?: Array<{ event?: string }> }).dataLayer ?? []).map(
      (entry) => entry.event,
    );

  beforeEach(stubBrowser);
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("does nothing when no GTM container is configured", async () => {
    const { track, writeConsent } = await load("");
    writeConsent("granted");
    track("consultation_start", { form_type: "consultation" });
    expect(events()).toEqual([]);
  });

  it("ignores a malformed GTM id", async () => {
    const { track, writeConsent } = await load("<script>");
    writeConsent("granted");
    track("consultation_start", { form_type: "consultation" });
    expect(events()).toEqual([]);
  });

  it("holds events until consent is granted, then sends them once", async () => {
    const { track, writeConsent, flushPendingEvents } = await load("GTM-TEST000");
    track("consultation_start", { form_type: "consultation" });
    expect(events()).toEqual([]);
    writeConsent("granted");
    flushPendingEvents();
    flushPendingEvents();
    expect(events()).toEqual(["consultation_start"]);
  });

  it("sends nothing when consent is denied", async () => {
    const { track, writeConsent, discardPendingEvents, flushPendingEvents } =
      await load("GTM-TEST000");
    track("consultation_start", { form_type: "consultation" });
    writeConsent("denied");
    discardPendingEvents();
    track("whatsapp_click", { placement: "footer" });
    flushPendingEvents();
    expect(events()).toEqual([]);
  });

  it("with a GA4 measurement id, sends each event as a gtag command", async () => {
    const { track, writeConsent } = await load("", "G-TEST000000");
    writeConsent("granted");
    track("whatsapp_click", { placement: "floating" });
    const commands = ((window as unknown as { dataLayer?: ArrayLike<unknown>[] }).dataLayer ?? []).map(
      (entry) => Array.from(entry),
    );
    expect(commands).toEqual([
      ["event", "whatsapp_click", { page_path: "/contacto", placement: "floating" }],
    ]);
  });

  it("prefers GTM when both ids are set, so events are not counted twice", async () => {
    const { track, writeConsent } = await load("GTM-TEST000", "G-TEST000000");
    writeConsent("granted");
    track("whatsapp_click", { placement: "header" });
    expect(events()).toEqual(["whatsapp_click"]);
  });

  it("ignores a malformed GA4 id", async () => {
    const { track, writeConsent } = await load("", "UA-12345");
    writeConsent("granted");
    track("whatsapp_click", { placement: "header" });
    expect(events()).toEqual([]);
  });

  it("drops immediate duplicates and repeated lead references", async () => {
    const { track, writeConsent } = await load("GTM-TEST000");
    writeConsent("granted");
    track("whatsapp_click", { placement: "footer" });
    track("whatsapp_click", { placement: "footer" });
    const lead = { form_type: "consultation" as const, lead_reference: "NX-ABCD2345" };
    track("generate_lead", lead);
    track("generate_lead", lead);
    expect(events()).toEqual(["whatsapp_click", "generate_lead"]);
  });
});
