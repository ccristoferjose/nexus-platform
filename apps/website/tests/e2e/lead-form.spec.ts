import type { Page, Route } from "@playwright/test";
import { commercialEvents, expect, setConsent, test } from "./fixtures";

const PERSONAL = {
  name: "Persona de Prueba",
  email: "persona.prueba@example.test",
  phone: "5550 1234",
  message: "Necesito orientación general para organizar mi actividad.",
};

async function fill(page: Page) {
  await page.getByLabel("Nombre completo").fill(PERSONAL.name);
  await page.getByLabel("Correo electrónico").fill(PERSONAL.email);
  await page.getByLabel(/Teléfono/).fill(PERSONAL.phone);
  await page.getByLabel("Tipo de cliente").selectOption("emprendedores");
  await page.getByLabel(/Servicio de interés/).selectOption("asesoria/financiera");
  await page.getByLabel("¿En qué podemos ayudarle?").fill(PERSONAL.message);
}

/** Mocks POST /api/leads and records the request bodies. */
async function mockLeads(page: Page, respond: (route: Route, call: number) => Promise<void>) {
  const bodies: Record<string, unknown>[] = [];
  await page.route("**/api/leads", async (route) => {
    bodies.push(route.request().postDataJSON());
    await respond(route, bodies.length);
  });
  return bodies;
}

const ok = (route: Route) =>
  route.fulfill({ status: 200, json: { ok: true, reference: "NX-TEST2345" } });

test.beforeEach(async ({ page }) => setConsent(page, "granted"));

test("shows accessible validation errors and sends nothing", async ({ page }) => {
  const bodies = await mockLeads(page, ok);
  await page.goto("/contacto");
  await page.getByRole("button", { name: "Enviar solicitud" }).click();

  const name = page.getByLabel("Nombre completo");
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toHaveAccessibleDescription(/Ingrese su nombre completo/);
  await expect(page.getByText("Ingrese un correo electrónico válido")).toBeVisible();
  await expect(page.getByText("Seleccione el tipo de cliente.")).toBeVisible();
  await expect(page.getByText("Revise los campos marcados e intente de nuevo.")).toBeVisible();

  await page.getByLabel("Correo electrónico").fill("correo-invalido");
  await page.getByLabel("Correo electrónico").blur();
  await expect(page.getByLabel("Correo electrónico")).toHaveAttribute("aria-invalid", "true");

  expect(bodies).toHaveLength(0);
  expect((await commercialEvents(page)).map((e) => e.event)).toEqual(["consultation_start"]);
});

test("submits once, confirms only after the server responds and tracks the lead", async ({ page }) => {
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  const bodies = await mockLeads(page, async (route) => {
    await gate;
    await ok(route);
  });

  await page.goto("/contacto");
  await fill(page);
  const submit = page.getByRole("button", { name: /Enviar solicitud|Enviando/ });
  await submit.click();

  // Loading state; a second click must not create a second request.
  await expect(submit).toHaveText("Enviando…");
  await submit.click({ force: true });
  await expect(page.getByRole("heading", { name: "Recibimos su solicitud" })).toBeHidden();
  expect((await commercialEvents(page)).map((e) => e.event)).not.toContain("generate_lead");

  release();
  await expect(page.getByRole("heading", { name: "Recibimos su solicitud" })).toBeFocused();
  await expect(page.getByText("NX-TEST2345")).toBeVisible();
  expect(bodies).toHaveLength(1);
  expect(bodies[0]).toMatchObject({
    name: PERSONAL.name,
    email: PERSONAL.email,
    customerType: "emprendedores",
    service: "asesoria/financiera",
    website: "",
  });

  const events = await commercialEvents(page);
  expect(events).toEqual([
    { event: "consultation_start", page_path: "/contacto", form_type: "consultation" },
    {
      event: "generate_lead",
      page_path: "/contacto",
      form_type: "consultation",
      lead_reference: "NX-TEST2345",
      customer_segment: "emprendedores",
      service_category: "asesoria",
      service_type: "asesoria_financiera",
    },
  ]);

  // Nothing the visitor typed may reach the dataLayer.
  const dataLayer = await page.evaluate(() => JSON.stringify((window as unknown as { dataLayer: unknown[] }).dataLayer));
  for (const value of Object.values(PERSONAL)) expect(dataLayer).not.toContain(value);
});

test("a failed delivery shows an error, keeps the input and tracks no lead; retry reuses the submission id", async ({ page }) => {
  const bodies = await mockLeads(page, (route, call) =>
    call === 1
      ? route.fulfill({ status: 502, json: { ok: false, error: "delivery_failed" } })
      : ok(route),
  );
  await page.goto("/contacto");
  await fill(page);
  await page.getByRole("button", { name: "Enviar solicitud" }).click();

  await expect(page.getByRole("alert").filter({ hasText: "No pudimos enviar su solicitud" })).toBeVisible();
  await expect(page.getByLabel("Nombre completo")).toHaveValue(PERSONAL.name);
  await expect(page.getByLabel("¿En qué podemos ayudarle?")).toHaveValue(PERSONAL.message);
  expect((await commercialEvents(page)).map((e) => e.event)).toEqual(["consultation_start"]);

  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByRole("heading", { name: "Recibimos su solicitud" })).toBeVisible();
  expect(bodies).toHaveLength(2);
  expect(bodies[1]!.submissionId).toBe(bodies[0]!.submissionId);
  expect((await commercialEvents(page)).filter((e) => e.event === "generate_lead")).toHaveLength(1);
});

test("a network failure is explained without losing the input", async ({ page }) => {
  await page.route("**/api/leads", (route) => route.abort());
  await page.goto("/contacto");
  await fill(page);
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByText("No hay conexión con el servidor")).toBeVisible();
  await expect(page.getByLabel("Correo electrónico")).toHaveValue(PERSONAL.email);
});

test("server field errors are shown next to the field", async ({ page }) => {
  await mockLeads(page, (route) =>
    route.fulfill({
      status: 400,
      json: { ok: false, error: "invalid", fieldErrors: { email: "Ingrese un correo electrónico válido." } },
    }),
  );
  await page.goto("/contacto");
  await fill(page);
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByLabel("Correo electrónico")).toBeFocused();
  await expect(page.getByLabel("Correo electrónico")).toHaveAttribute("aria-invalid", "true");
});

test.describe("lead API", () => {
  test("rejects invalid payloads with field errors and never caches", async ({ request }) => {
    const response = await request.post("/api/leads", {
      data: { name: "", email: "x", phone: "", customerType: "", service: "", message: "", submissionId: "x", elapsedMs: 0, website: "" },
    });
    expect(response.status()).toBe(400);
    expect(response.headers()["cache-control"]).toBe("no-store");
    const body = await response.json();
    expect(body).toMatchObject({ ok: false, error: "invalid" });
    expect(Object.keys(body.fieldErrors)).toEqual(expect.arrayContaining(["name", "email", "customerType", "message"]));
  });

  test("rejects malformed JSON, cross-site posts and other methods", async ({ request }) => {
    const malformed = await request.post("/api/leads", { data: "not json", headers: { "Content-Type": "application/json" } });
    expect(malformed.status()).toBe(400);

    const crossSite = await request.post("/api/leads", { data: {}, headers: { Origin: "https://evil.example" } });
    expect(crossSite.status()).toBe(400);
    expect(await crossSite.json()).toEqual({ ok: false, error: "rejected" });

    expect((await request.get("/api/leads")).status()).toBe(405);
  });
});
