import { KEY_PATHS, SERVICE_PATHS, expect, isMobile, setConsent, test } from "./fixtures";

test.beforeEach(async ({ page }) => setConsent(page, "denied"));

test("homepage states the offer and leads to the consultation and the services", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Su crecimiento comienza con decisiones financieras inteligentes.",
  );
  await expect(page.getByText("Contabilidad, asesoría y soluciones tributarias para personas y empresas.")).toBeVisible();

  const hero = page.locator("main");
  await hero.getByRole("link", { name: "Explorar servicios" }).click();
  await expect(page).toHaveURL("/servicios");

  await page.goto("/");
  await expect(hero.getByRole("link", { name: /Escribir por WhatsApp/ }).first()).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\//,
  );
  await hero.getByRole("link", { name: "Solicitar asesoría por formulario" }).click();
  await expect(page).toHaveURL("/contacto");
});

test("desktop header reaches every main section and the service categories", async ({ page }, testInfo) => {
  test.skip(isMobile(testInfo.project.name), "desktop navigation");
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Principal", exact: true });

  await nav.getByRole("link", { name: "Nosotros" }).click();
  await expect(page).toHaveURL("/nosotros");
  await expect(nav.getByRole("link", { name: "Nosotros" })).toHaveAttribute("aria-current", "page");

  const servicesButton = nav.getByRole("button", { name: "Servicios" });
  await expect(servicesButton).toHaveAttribute("aria-expanded", "false");
  await servicesButton.click();
  await expect(servicesButton).toHaveAttribute("aria-expanded", "true");
  for (const label of ["Todos los servicios", "Contabilidad", "Asesoría", "Gestiones"]) {
    await expect(nav.getByRole("link", { name: label, exact: true })).toBeVisible();
  }
  await page.keyboard.press("Escape");
  await expect(servicesButton).toHaveAttribute("aria-expanded", "false");
  await expect(servicesButton).toBeFocused();

  await servicesButton.click();
  await nav.getByRole("link", { name: "Asesoría", exact: true }).click();
  await expect(page).toHaveURL("/servicios/asesoria");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Asesoría");

  await expect(nav.getByRole("link", { name: /Escribir por WhatsApp/ })).toHaveAttribute(
    "href",
    /^https:\/\/wa\.me\//,
  );
  await nav.getByRole("link", { name: "Contacto" }).click();
  await expect(page).toHaveURL("/contacto");
});

test("category page lists its services and links to each service page", async ({ page }) => {
  await page.goto("/servicios/contabilidad");
  const list = page.locator("main");
  await list.getByRole("link", { name: /Contabilidad para sociedades anónimas/ }).click();
  await expect(page).toHaveURL("/servicios/contabilidad/sociedades-anonimas");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contabilidad para sociedades anónimas");

  // Breadcrumb leads back to the category.
  await page.getByRole("navigation", { name: "Ruta de navegación" }).getByRole("link", { name: "Contabilidad" }).click();
  await expect(page).toHaveURL("/servicios/contabilidad");
});

for (const path of SERVICE_PATHS) {
  test(`service page ${path} has the required content`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    for (const heading of ["En qué consiste", "¿Para quién es este servicio?", "Situaciones que ayudamos a resolver", "Cómo trabajamos", "Lo que obtiene", "Servicios relacionados"]) {
      await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    }
    const cta = page.locator("main").getByRole("link", { name: "Solicitar asesoría" }).first();
    await expect(cta).toHaveAttribute("href", `/contacto?servicio=${encodeURIComponent(path.replace("/servicios/", ""))}`);
    await expect(page.locator("main").getByRole("link", { name: /Escribir por WhatsApp/ }).first()).toBeVisible();
  });
}

test("consultation link from a service preselects it in the form", async ({ page }) => {
  await page.goto("/servicios/asesoria/financiera");
  await page.locator("main").getByRole("link", { name: "Solicitar asesoría" }).first().click();
  await expect(page.getByLabel("Servicio de interés")).toHaveValue("asesoria/financiera");
});

test("unknown pages return a 404 with a way forward", async ({ page }) => {
  for (const path of ["/no-existe", "/servicios/inexistente", "/servicios/contabilidad/inexistente", "/blog/inexistente"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("No encontramos esta página");
    await expect(page.locator("main").getByRole("link", { name: "Ir al inicio" })).toBeVisible();
  }
});

test("no page overflows horizontally at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of KEY_PATHS) {
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
