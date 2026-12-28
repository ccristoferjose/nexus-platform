import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { KEY_PATHS, expect, setConsent, test } from "./fixtures";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/**
 * Scrolls through the page so every scroll entrance has finished. Colour
 * contrast is then measured on the final state, not mid-transition.
 */
async function settleEntrances(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(40);
  }
  await expect(page.locator("[data-reveal]:not([data-revealed])")).toHaveCount(0);
  await page.waitForTimeout(1300);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

async function expectNoViolations(page: Page, context: string) {
  if (await page.evaluate(() => document.documentElement.classList.contains("motion-ready"))) {
    await settleEntrances(page);
  }
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const summary = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    nodes: violation.nodes.map((node) => node.target.join(" ")).slice(0, 5),
  }));
  expect(summary, context).toEqual([]);
}

for (const path of KEY_PATHS) {
  test(`${path} has no detectable WCAG 2.2 AA violations`, async ({ page }) => {
    await setConsent(page, "denied");
    await page.goto(path);
    await expectNoViolations(page, path);
  });
}

test("homepage has no violations with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await setConsent(page, "denied");
  await page.goto("/");
  await expectNoViolations(page, "reduced motion");
});

test("consent banner has no violations", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("region", { name: "Preferencias de analítica" })).toBeVisible();
  await expectNoViolations(page, "consent banner");
});

test("open menus have no violations", async ({ page }, testInfo) => {
  await setConsent(page, "denied");
  await page.goto("/");
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "Menú" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  } else {
    await page.getByRole("button", { name: "Servicios" }).click();
  }
  await expectNoViolations(page, "open menu");
});

test("form error state and finder result have no violations", async ({ page }) => {
  await setConsent(page, "denied");
  await page.goto("/contacto");
  await page.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(page.getByText("Revise los campos marcados")).toBeVisible();
  await expectNoViolations(page, "form errors");

  await page.goto("/encuentre-su-servicio");
  for (const [option, button] of [
    ["Represento a una empresa", "Continuar"],
    ["Sí, bajo otro régimen", "Continuar"],
    ["Otra actividad", "Continuar"],
    ["Que lleven mi contabilidad", "Continuar"],
    ["Servicio recurrente", "Ver sugerencia"],
  ] as const) {
    await page.getByRole("radio", { name: option }).check();
    await page.getByRole("button", { name: button }).click();
  }
  await expect(page.getByText("Nuestra sugerencia")).toBeVisible();
  await expectNoViolations(page, "finder result");
});

test("skip link is the first focusable element and targets the main content", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "keyboard journey");
  await setConsent(page, "denied");
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Saltar al contenido" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await expect(skip).toHaveAttribute("href", "#contenido");
  await expect(page.locator("main#contenido")).toHaveCount(1);
});

test("content is fully visible with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await setConsent(page, "denied");
  await page.goto("/");
  for (const heading of ["Tres formas de acompañarle", "Acompañamiento que le da claridad", "Lo que suelen preguntarnos"]) {
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }
});
