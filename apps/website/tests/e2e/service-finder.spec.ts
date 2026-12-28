import type { Page } from "@playwright/test";
import { commercialEvents, expect, setConsent, test } from "./fixtures";

async function answer(page: Page, option: string, button = "Continuar") {
  await page.getByRole("radio", { name: option }).check();
  await page.getByRole("button", { name: button }).click();
}

test.beforeEach(async ({ page }) => setConsent(page, "granted"));

test("requires an answer before continuing", async ({ page }) => {
  await page.goto("/encuentre-su-servicio");
  await expect(page.getByText("Pregunta 1 de 5")).toBeVisible();
  await expect(page.getByRole("button", { name: "Atrás" })).toBeDisabled();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Seleccione una opción para continuar." })).toBeVisible();
  await expect(page.getByText("Pregunta 1 de 5")).toBeVisible();
});

test("completes the questionnaire, allows going back and recommends a service", async ({ page }) => {
  await page.goto("/encuentre-su-servicio");

  await answer(page, "Soy una persona individual");
  await expect(page.getByText("Pregunta 2 de 5")).toBeVisible();
  await expect(page.getByRole("heading", { name: "¿Actualmente cuenta con registro tributario?" })).toBeFocused();

  // Back keeps the previous answer.
  await page.getByRole("button", { name: "Atrás" }).click();
  await expect(page.getByRole("radio", { name: "Soy una persona individual" })).toBeChecked();
  await page.getByRole("button", { name: "Continuar" }).click();

  await answer(page, "Sí, como pequeño contribuyente");
  await answer(page, "Vendo productos o tengo un comercio");
  await answer(page, "Que lleven mi contabilidad");
  await answer(page, "Servicio recurrente", "Ver sugerencia");

  await expect(page.getByRole("heading", { name: "Contabilidad para pequeños contribuyentes" })).toBeFocused();
  await expect(page.getByText("orientación inicial")).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "Solicitar asesoría" })).toHaveAttribute(
    "href",
    "/contacto?servicio=contabilidad%2Fpequenos-contribuyentes",
  );
  await expect(page.getByRole("link", { name: "Ver el servicio: Pequeños contribuyentes" })).toHaveAttribute(
    "href",
    "/servicios/contabilidad/pequenos-contribuyentes",
  );

  const events = await commercialEvents(page);
  expect(events).toEqual([
    { event: "service_finder_start", page_path: "/encuentre-su-servicio", placement: "finder_page" },
    {
      event: "service_finder_complete",
      page_path: "/encuentre-su-servicio",
      recommendation_type: "accounting_small_taxpayer",
      customer_segment: "pequenos_contribuyentes",
    },
  ]);

  // Back from the result returns to the last question; restart clears answers.
  await page.getByRole("button", { name: "Atrás" }).click();
  await expect(page.getByText("Pregunta 5 de 5")).toBeVisible();
  await page.getByRole("button", { name: "Ver sugerencia" }).click();
  await page.getByRole("button", { name: "Volver a empezar" }).click();
  await expect(page.getByText("Pregunta 1 de 5")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Soy una persona individual" })).not.toBeChecked();
});

test("falls back to a personalized consultation when the visitor is unsure", async ({ page }) => {
  await page.goto("/encuentre-su-servicio");
  await answer(page, "Represento a una empresa");
  await answer(page, "No estoy seguro");
  await answer(page, "Otra actividad");
  await answer(page, "No estoy seguro");
  await answer(page, "Aún no lo sé", "Ver sugerencia");
  await expect(page.getByRole("heading", { name: "Una asesoría personalizada" })).toBeVisible();
  await expect(page.locator("main").getByRole("link", { name: "Solicitar asesoría" })).toHaveAttribute("href", "/contacto");
});

test("can be completed with the keyboard only", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "keyboard journey");
  await page.goto("/encuentre-su-servicio");
  await page.getByRole("radio", { name: "Soy una persona individual" }).focus();
  for (let step = 0; step < 5; step += 1) {
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    if (step < 4) {
      await expect(page.getByText(`Pregunta ${step + 2} de 5`)).toBeVisible();
      await page.keyboard.press("Tab");
    }
  }
  await expect(page.getByText("Nuestra sugerencia")).toBeVisible();
});
