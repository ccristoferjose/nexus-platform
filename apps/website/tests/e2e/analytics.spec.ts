import { commercialEvents, expect, setConsent, test } from "./fixtures";

test("nothing is tracked or loaded before the visitor decides", async ({ page, gtmRequests }) => {
  await page.goto("/servicios/asesoria/tributaria");
  await expect(page.getByRole("region", { name: "Preferencias de analítica" })).toBeVisible();
  expect(await commercialEvents(page)).toEqual([]);
  expect(gtmRequests).toEqual([]);
  expect(await page.evaluate(() => document.cookie)).toBe("");
});

test("accepting loads GTM once and sends the held service view exactly once", async ({ page, gtmRequests }) => {
  await page.goto("/servicios/asesoria/tributaria");
  await page.getByRole("button", { name: "Aceptar" }).click();
  await expect(page.getByRole("region", { name: "Preferencias de analítica" })).toBeHidden();

  await expect.poll(() => gtmRequests.length).toBe(1);
  expect(gtmRequests[0]).toContain("gtm.js?id=GTM-TEST000");
  expect(await commercialEvents(page)).toEqual([
    {
      event: "service_view",
      page_path: "/servicios/asesoria/tributaria",
      service_category: "asesoria",
      service_type: "asesoria_tributaria",
    },
  ]);

  // Client-side navigation to another service: one more view, GTM not reloaded.
  await page.locator("main").getByRole("link", { name: /^Asesoría financiera/ }).first().click();
  await expect(page).toHaveURL("/servicios/asesoria/financiera");
  await expect.poll(async () => (await commercialEvents(page)).map((e) => e.service_type)).toEqual([
    "asesoria_tributaria",
    "asesoria_financiera",
  ]);
  expect(gtmRequests).toHaveLength(1);
});

test("rejecting keeps analytics off across pages", async ({ page, gtmRequests }) => {
  await page.goto("/servicios/asesoria/tributaria");
  await page.getByRole("button", { name: "Rechazar" }).click();
  await expect(page.getByRole("region", { name: "Preferencias de analítica" })).toBeHidden();

  await page.goto("/servicios/contabilidad/personas-individuales");
  await expect(page.getByRole("region", { name: "Preferencias de analítica" })).toBeHidden();
  await page.locator("main").getByRole("link", { name: /Escribir por WhatsApp/ }).first().evaluate((link) => {
    link.addEventListener("click", (event) => event.preventDefault());
    (link as HTMLElement).click();
  });
  expect(await commercialEvents(page)).toEqual([]);
  expect(gtmRequests).toEqual([]);
});

test("pages that are not services emit no service view", async ({ page }) => {
  await setConsent(page, "granted");
  for (const path of ["/", "/servicios", "/servicios/contabilidad", "/nosotros"]) {
    await page.goto(path);
    expect(await commercialEvents(page), path).toEqual([]);
  }
});

test("a WhatsApp click is tracked once as intent, without the destination URL", async ({ page }) => {
  await setConsent(page, "granted");
  await page.goto("/servicios/gestiones/actualizacion-nit");
  const link = page.locator("main").getByRole("link", { name: /Escribir por WhatsApp/ }).first();
  await expect(link).toHaveAttribute("href", /^https:\/\/wa\.me\/50200000000\?text=/);
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");

  // Keep the test on the page: cancel the navigation, not the click event.
  await link.evaluate((el) => el.addEventListener("click", (event) => event.preventDefault()));
  await link.click();

  const clicks = (await commercialEvents(page)).filter((e) => e.event === "whatsapp_click");
  expect(clicks).toEqual([
    {
      event: "whatsapp_click",
      page_path: "/servicios/gestiones/actualizacion-nit",
      placement: "service_page",
      service_category: "gestiones",
      service_type: "gestiones_actualizacion_nit",
    },
  ]);
  expect(JSON.stringify(clicks)).not.toContain("50200000000");
});

test("the footer WhatsApp link reports its own placement", async ({ page }) => {
  await setConsent(page, "granted");
  await page.goto("/");
  const link = page.getByRole("contentinfo").getByRole("link", { name: /Escribir por WhatsApp/ });
  await link.evaluate((el) => el.addEventListener("click", (event) => event.preventDefault()));
  await link.click();
  expect(await commercialEvents(page)).toEqual([
    { event: "whatsapp_click", page_path: "/", placement: "footer" },
  ]);
});

test("the floating WhatsApp button is on every page and reports its own placement", async ({ page }) => {
  await setConsent(page, "granted");
  for (const path of ["/", "/servicios", "/nosotros", "/contacto"]) {
    await page.goto(path);
    await expect(page.locator('a[data-placement="floating"]'), path).toBeVisible();
  }
  const link = page.locator('a[data-placement="floating"]');
  await expect(link).toHaveAccessibleName(/Escribir por WhatsApp/);
  await link.evaluate((el) => el.addEventListener("click", (event) => event.preventDefault()));
  await link.click();
  expect(await commercialEvents(page)).toEqual([
    { event: "whatsapp_click", page_path: "/contacto", placement: "floating" },
  ]);
});

test("WhatsApp is the main action in the header, the hero and the closing panel", async ({ page }) => {
  await page.goto("/");
  for (const placement of ["hero", "cta_band"]) {
    await expect(page.locator(`a[data-placement="${placement}"]`), placement).toBeVisible();
  }
  const header = page.locator('a[data-placement="header"], a[data-placement="mobile_menu"]');
  await expect(header).toHaveCount(2);
});

test("the privacy page lets visitors change their choice", async ({ page }) => {
  await setConsent(page, "granted");
  await page.goto("/privacidad");
  await expect(page.getByText("Su preferencia actual: aceptada.")).toBeVisible();
  await page.getByRole("button", { name: "Rechazar analítica" }).click();
  await expect(page.getByText("Su preferencia actual: rechazada.")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("nexus_analytics_consent"))).toBe("denied");
});
