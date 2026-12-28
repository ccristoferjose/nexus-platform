import { expect, isMobile, setConsent, test } from "./fixtures";

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(!isMobile(testInfo.project.name), "mobile navigation");
  await setConsent(page, "denied");
});

test("mobile menu opens, navigates and closes", async ({ page }) => {
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Menú" });
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Menú de navegación" });
  await expect(dialog).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  for (const label of ["Inicio", "Nosotros", "Servicios", "Contabilidad", "Asesoría", "Gestiones", "Contacto", "Solicitar asesoría"]) {
    await expect(dialog.getByRole("link", { name: label, exact: true })).toBeVisible();
  }

  await dialog.getByRole("link", { name: "Gestiones", exact: true }).click();
  await expect(page).toHaveURL("/servicios/gestiones");
  await expect(dialog).toBeHidden();
});

test("mobile menu closes with Escape and with its close button, returning focus", async ({ page }) => {
  await page.goto("/servicios");
  const trigger = page.getByRole("button", { name: "Menú" });
  const dialog = page.getByRole("dialog", { name: "Menú de navegación" });

  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");

  await trigger.click();
  await dialog.getByRole("button", { name: "Cerrar" }).click();
  await expect(dialog).toBeHidden();
});
