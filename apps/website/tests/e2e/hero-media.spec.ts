import { expect, test } from "./fixtures";

test.describe("hero media", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "viewport-independent; run once");
  });

  test("plays a silent looping video over the still image and can be paused", async ({ page }) => {
    await page.goto("/");
    const video = page.locator("video");
    await expect(video).toHaveCount(1);
    await expect(video).toHaveJSProperty("muted", true);
    await expect(video).toHaveJSProperty("loop", true);
    await expect(video).toHaveAttribute("aria-hidden", "true");

    const pause = page.getByRole("button", { name: "Pausar el video" });
    await expect(pause).toBeVisible();
    await expect(video).toHaveJSProperty("paused", false);
    await pause.click();
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    await expect(video).toHaveJSProperty("paused", true);
    await pause.click();
    await expect(video).toHaveJSProperty("paused", false);
  });

  test("with reduced motion the video is never requested and the still remains", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const requests: string[] = [];
    page.on("request", (request) => requests.push(request.url()));
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("video")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Pausar el video" })).toHaveCount(0);
    expect(requests.filter((url) => url.endsWith(".mp4"))).toEqual([]);
    await expect(page.locator("[data-parallax] img")).toBeVisible();
  });

  test("without JavaScript the still image is shown", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("[data-parallax] img")).toBeVisible();
    await expect(page.locator("video")).toHaveCount(0);
    await context.close();
  });
});
