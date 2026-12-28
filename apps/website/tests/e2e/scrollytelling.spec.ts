import type { Page } from "@playwright/test";
import { expect, setConsent, test } from "./fixtures";

const WIDTHS = [1440, 1024, 768, 390, 360];

/** `data-reveal` elements that are still in their hidden starting state. */
async function hiddenReveals(page: Page, onlyInViewport: boolean): Promise<string[]> {
  return page.evaluate((inViewport) => {
    const ready = document.documentElement.classList.contains("motion-ready");
    if (!ready) return [];
    return Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])"))
      .filter((element) => {
        if (!inViewport) return true;
        // Clearly inside the observer's trigger area (bottom 10% excluded).
        const rect = element.getBoundingClientRect();
        const visible = Math.min(rect.bottom, window.innerHeight * 0.9) - Math.max(rect.top, 0);
        return visible / rect.height > 0.25;
      })
      .map((element) => element.textContent?.trim().slice(0, 40) ?? "");
  }, onlyInViewport);
}

async function scrollTo(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
}

async function pageHeight(page: Page) {
  return page.evaluate(() => document.documentElement.scrollHeight);
}

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !/googletagmanager|ERR_FAILED/.test(message.text())) {
      errors.push(message.text());
    }
  });
  return errors;
}

test.beforeEach(async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "viewports are set explicitly in these tests");
  await setConsent(page, "denied");
});

test.describe("progressive enhancement", () => {
  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("all homepage content, links and actions are visible", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("html")).not.toHaveClass(/motion-ready/);
      const opacities = await page.locator("[data-reveal]").evaluateAll((elements) =>
        elements.map((element) => getComputedStyle(element).opacity),
      );
      expect(opacities.length).toBeGreaterThan(10);
      expect(new Set(opacities)).toEqual(new Set(["1"]));

      for (const heading of ["Tres formas de acompañarle", "Contabilidad", "Asesoría", "Gestiones", "Un servicio acorde con su situación", "Acompañamiento que le da claridad", "De la primera consulta a una propuesta a su medida"]) {
        await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
      }
      const main = page.locator("main");
      for (const service of ["Pequeños contribuyentes", "Personas individuales", "Sociedades anónimas", "Asesoría financiera", "Asesoría tributaria", "Inscripción de pequeños contribuyentes", "Actualización de NIT", "Otros trámites"]) {
        await expect(main.getByRole("link", { name: new RegExp(`^${service}`) }).first()).toBeVisible();
      }
      await expect(main.getByRole("link", { name: "Solicitar asesoría" }).first()).toBeVisible();
      await expect(main.getByRole("link", { name: "Encuentre su servicio" })).toBeVisible();
    });
  });

  test("hidden states exist only after the motion code is running, and never above the fold", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/motion-ready/);
    // The hero is not part of the entrance system.
    await expect(page.locator("h1").locator("xpath=ancestor-or-self::*[@data-reveal]")).toHaveCount(0);
    expect(await hiddenReveals(page, true)).toEqual([]);
  });
});

test.describe("scroll entrances", () => {
  test("fire once on entering the viewport and run to completion", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const wrapper = page.locator('[data-reveal="mask"]', { hasText: "Acompañamiento que le da claridad" });
    const heading = wrapper.locator("h2");
    await expect(wrapper).not.toHaveAttribute("data-revealed");
    expect(await heading.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");

    await wrapper.scrollIntoViewIfNeeded();
    await expect(wrapper).toHaveAttribute("data-revealed", "animated");
    // Completes on its own, with no further scrolling.
    await expect
      .poll(() => heading.evaluate((el) => getComputedStyle(el).transform), { timeout: 3000 })
      .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);

    // Scrolling away and back does not replay it.
    await scrollTo(page, 0);
    await wrapper.scrollIntoViewIfNeeded();
    await expect(wrapper).toHaveAttribute("data-revealed", "animated");
    expect(await heading.evaluate((el) => getComputedStyle(el).transform)).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });

  test("slow scroll in both directions leaves nothing hidden", async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const height = await pageHeight(page);
    for (let y = 0; y < height; y += 300) {
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(60);
      expect(await hiddenReveals(page, true), `down at ${y}`).toEqual([]);
    }
    expect(await hiddenReveals(page, false)).toEqual([]);
    for (let y = height; y > 0; y -= 300) {
      await page.mouse.wheel(0, -300);
      await page.waitForTimeout(30);
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(await hiddenReveals(page, false)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("fast scroll and jumping to the end leave nothing hidden on screen", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.mouse.wheel(0, 20000);
    await page.waitForTimeout(400);
    expect(await hiddenReveals(page, true)).toEqual([]);
    // Coming back up, skipped sections reveal as they enter.
    for (let i = 0; i < 12; i += 1) {
      await page.mouse.wheel(0, -700);
      await page.waitForTimeout(250);
      expect(await hiddenReveals(page, true), `up step ${i}`).toEqual([]);
    }
  });

  test("reloading partway down shows the content already scrolled past", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await scrollTo(page, 2600);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/motion-ready/);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(1000);
    const hiddenAbove = await page.evaluate(() =>
      Array.from(document.querySelectorAll("[data-reveal]:not([data-revealed])")).filter(
        (element) => element.getBoundingClientRect().top < window.innerHeight,
      ).length,
    );
    expect(hiddenAbove).toBe(0);
  });

  test("keyboard focus reveals content that has not animated in yet", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const item = page.locator('article[data-reveal="fade"]', { hasText: "Sociedades anónimas" }).first();
    await expect(item).not.toHaveAttribute("data-revealed");
    await item.getByRole("link").first().focus();
    await expect(item).toHaveAttribute("data-revealed", "instant");
    await expect(item).toHaveCSS("opacity", "1");
  });

  test("works again after client-side navigation and leaves other pages untouched", async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.getByRole("link", { name: "Explorar servicios" }).click();
    await expect(page).toHaveURL("/servicios");
    expect(await hiddenReveals(page, false)).toEqual([]);

    await page.getByRole("navigation", { name: "Principal", exact: true }).getByRole("link", { name: "Inicio" }).click();
    await expect(page).toHaveURL("/");
    const wrapper = page.locator('[data-reveal="mask"]', { hasText: "Acompañamiento que le da claridad" });
    await expect(wrapper).not.toHaveAttribute("data-revealed");
    await wrapper.scrollIntoViewIfNeeded();
    await expect(wrapper).toHaveAttribute("data-revealed", "animated");
    expect(errors).toEqual([]);
  });
});

test.describe("reduced motion", () => {
  test("no hidden states, no parallax, content in natural order", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveClass(/motion-ready/);
    const styles = await page.locator("[data-reveal], [data-reveal] > *").evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        return `${style.opacity}|${style.transform}`;
      }),
    );
    expect(new Set(styles)).toEqual(new Set(["1|none"]));
    await expect(page.locator("[data-parallax]")).toHaveCSS("animation-name", "none");
    await expect(page.locator("[data-stage-visual]").first()).toHaveCSS("transition-duration", /^(0s|1e-05s)$/);

    // The sticky showcase still tracks the category being read, without animation.
    await page.locator("#servicios-gestiones").scrollIntoViewIfNeeded();
    await page.locator("#servicios-gestiones h3").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(page.getByRole("navigation", { name: "Categorías de servicio" }).getByRole("link", { name: "Gestiones" })).toHaveAttribute("aria-current", "location");
  });

  test("switching the preference while the page is open removes hidden states", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/motion-ready/);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("html")).not.toHaveClass(/motion-ready/);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator("html")).toHaveClass(/motion-ready/);
  });
});

test.describe("sticky service showcase", () => {
  for (const width of [1440, 1024]) {
    test(`at ${width}px the visual stays in place and follows the category being read`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const index = page.getByRole("navigation", { name: "Categorías de servicio" });
      const panel = index.locator("xpath=..");
      await expect(panel).toHaveCSS("position", "sticky");
      await expect(index.getByRole("link", { name: "Contabilidad" })).toHaveAttribute("aria-current", "location");

      for (const [slug, label] of [["asesoria", "Asesoría"], ["gestiones", "Gestiones"], ["contabilidad", "Contabilidad"]] as const) {
        await page.locator(`#servicios-${slug} h3`).evaluate((el) => el.scrollIntoView({ block: "center" }));
        await expect(index.getByRole("link", { name: label })).toHaveAttribute("aria-current", "location");
        await expect(index.locator('[aria-current="location"]')).toHaveCount(1);
        // Stuck below the header once the showcase has reached it; fully on screen always.
        const box = await panel.evaluate((el) => {
          const rect = el.getBoundingClientRect();
          return { top: Math.round(rect.top), bottom: Math.round(rect.bottom) };
        });
        if (slug === "contabilidad") {
          expect(box.top, slug).toBeGreaterThanOrEqual(112);
        } else {
          expect(box.top, slug).toBe(112);
          expect(box.bottom, slug).toBeLessThanOrEqual(900);
        }
        await expect(page.locator(`#servicios-${slug}`).getByRole("link").first()).toBeVisible();
      }
    });
  }

  test("visuals wipe with clip-path only and only the reached ones are shown", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const visuals = page.locator("[data-stage-visual]");
    await expect(visuals).toHaveCount(3);
    await expect(visuals.first()).toHaveCSS("transition-property", "clip-path");
    await page.locator("#servicios-asesoria h3").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(visuals.nth(1)).toHaveCSS("clip-path", "inset(0px)");
    await expect(visuals.nth(2)).toHaveCSS("clip-path", "inset(100% 0px 0px)");
  });

  test("index links jump to the category without hiding its heading under the header", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#servicios-contabilidad").scrollIntoViewIfNeeded();
    await page.getByRole("navigation", { name: "Categorías de servicio" }).getByRole("link", { name: "Gestiones" }).click();
    await expect(page).toHaveURL("/#servicios-gestiones");
    const top = await page.locator("#servicios-gestiones").evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(72);
    expect(top).toBeLessThan(400);
  });

  for (const width of [768, 390, 360]) {
    test(`at ${width}px there is no sticky stage and each category has its own visual`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      await expect(page.getByRole("navigation", { name: "Categorías de servicio" })).toBeHidden();
      for (const slug of ["contabilidad", "asesoria", "gestiones"]) {
        const block = page.locator(`#servicios-${slug}`);
        const visual = block.locator("> div").first();
        await expect(visual).toBeVisible();
        const box = await visual.boundingBox();
        expect(box!.height).toBeGreaterThan(120);
        await expect(block.getByRole("heading", { level: 3 })).toBeVisible();
      }
      const stickyCount = await page.locator("main *").evaluateAll(
        (elements) => elements.filter((el) => getComputedStyle(el).position === "sticky" && (el as HTMLElement).offsetParent !== null).length,
      );
      expect(stickyCount).toBe(0);
    });
  }
});

test.describe("layout stability", () => {
  for (const width of WIDTHS) {
    test(`no horizontal overflow at ${width}px, before and after scrolling`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(await overflow()).toBeLessThanOrEqual(0);
      await page.mouse.wheel(0, 20000);
      await page.waitForTimeout(300);
      expect(await overflow()).toBeLessThanOrEqual(0);
    });
  }

  test("resizing across the breakpoint inside the showcase keeps it consistent", async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#servicios-asesoria h3").evaluate((el) => el.scrollIntoView({ block: "center" }));
    const index = page.getByRole("navigation", { name: "Categorías de servicio" });
    await expect(index.getByRole("link", { name: "Asesoría" })).toHaveAttribute("aria-current", "location");

    await page.setViewportSize({ width: 700, height: 900 });
    await expect(index).toBeHidden();
    await expect(page.locator("#servicios-asesoria > div").first()).toBeVisible();

    await page.setViewportSize({ width: 1200, height: 900 });
    await expect(index).toBeVisible();
    await page.locator("#servicios-gestiones h3").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(index.getByRole("link", { name: "Gestiones" })).toHaveAttribute("aria-current", "location");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test("the hero parallax moves the motif with a transform and nothing else", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const motif = page.locator("[data-parallax]");
    await expect(motif).toHaveCSS("animation-name", "parallax-drift");
    const before = await motif.evaluate((el) => getComputedStyle(el).transform);
    await scrollTo(page, 500);
    await expect.poll(() => motif.evaluate((el) => getComputedStyle(el).transform)).not.toBe(before);
    const panelOverflow = await motif.evaluate((el) => getComputedStyle(el.parentElement!).overflow);
    expect(panelOverflow).toBe("clip");
  });

  test("calls to action stay usable after the entrances", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.mouse.wheel(0, 20000);
    const cta = page.locator("main").getByRole("link", { name: "Solicitar asesoría" }).last();
    await cta.click();
    await expect(page).toHaveURL("/contacto");
  });
});
