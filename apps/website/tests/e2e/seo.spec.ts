import { KEY_PATHS, SERVICE_PATHS, expect, setConsent, test } from "./fixtures";

const ORIGIN = "https://nexuscf.gt";
const INDEXABLE = [
  "/",
  "/servicios",
  "/servicios/contabilidad",
  "/servicios/asesoria",
  "/servicios/gestiones",
  ...SERVICE_PATHS,
  "/encuentre-su-servicio",
  "/contacto",
  "/nosotros",
];
const NOINDEX = ["/privacidad", "/blog"];

test.beforeEach(async ({ page }) => setConsent(page, "denied"));

test("every page has unique metadata, a canonical URL, one H1 and valid structured data", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "metadata does not vary by device");
  const titles = new Set<string>();
  const descriptions = new Set<string>();

  for (const path of [...INDEXABLE, ...NOINDEX]) {
    await page.goto(path);
    const title = await page.title();
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    expect(title.length, path).toBeGreaterThan(10);
    expect(description?.length ?? 0, path).toBeGreaterThan(50);
    titles.add(title);
    descriptions.add(description!);

    await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute("href", `${ORIGIN}${path === "/" ? "" : path}`);
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.locator("h1"), path).toHaveCount(1);
    await expect(page.locator('meta[property="og:title"]'), path).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]'), path).toHaveCount(1);

    const robotsMeta = page.locator('meta[name="robots"]');
    const robots = (await robotsMeta.count()) > 0 ? await robotsMeta.getAttribute("content") : null;
    if (NOINDEX.includes(path)) expect(robots, path).toContain("noindex");
    else expect(robots ?? "", path).not.toContain("noindex");

    // Heading levels never skip.
    const levels = await page.locator("main :is(h1,h2,h3,h4)").evaluateAll((nodes) => nodes.map((n) => Number(n.tagName[1])));
    levels.reduce((previous, level) => {
      expect(level - previous, `${path}: h${previous} -> h${level}`).toBeLessThanOrEqual(1);
      return level;
    }, 0);

    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    for (const block of blocks) expect(() => JSON.parse(block), path).not.toThrow();
  }

  const total = INDEXABLE.length + NOINDEX.length;
  expect(titles.size).toBe(total);
  expect(descriptions.size).toBe(total);
});

test("structured data describes the business, services and breadcrumbs with confirmed facts only", async ({ page }) => {
  const read = async (path: string) => {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    return blocks.map((block) => JSON.parse(block));
  };

  const home = await read("/");
  const business = home.find((entry) => entry["@type"] === "AccountingService");
  expect(business).toMatchObject({
    name: "NEXUS Contabilidad & Finanzas",
    url: ORIGIN,
    address: { addressLocality: "San José Pinula", addressCountry: "GT" },
  });
  for (const unconfirmed of ["telephone", "email", "openingHours", "sameAs", "aggregateRating", "priceRange", "foundingDate"]) {
    expect(business, unconfirmed).not.toHaveProperty(unconfirmed);
  }
  expect(business.address).not.toHaveProperty("streetAddress");
  expect(home.some((entry) => entry["@type"] === "WebSite")).toBe(true);

  const service = await read("/servicios/asesoria/tributaria");
  expect(service.find((entry) => entry["@type"] === "Service")).toMatchObject({
    name: "Asesoría tributaria",
    url: `${ORIGIN}/servicios/asesoria/tributaria`,
  });
  const breadcrumb = service.find((entry) => entry["@type"] === "BreadcrumbList");
  expect(breadcrumb.itemListElement.map((item: { name: string }) => item.name)).toEqual([
    "Inicio",
    "Servicios",
    "Asesoría",
    "Asesoría tributaria",
  ]);
});

test("robots.txt and sitemap.xml list the indexable pages only", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /api/");
  expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(urls.sort()).toEqual(INDEXABLE.map((path) => `${ORIGIN}${path === "/" ? "" : path}`).sort());
});

test("security headers are present", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["strict-transport-security"]).toContain("max-age=");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("no internal link is broken", async ({ page, request }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "links do not vary by device");
  const found = new Set<string>();
  for (const path of [...new Set([...KEY_PATHS, ...INDEXABLE])]) {
    await page.goto(path);
    const hrefs = await page.locator("a[href]").evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    hrefs.filter((href) => href.startsWith("/")).forEach((href) => found.add(href.split("#")[0]!));
  }
  expect(found.size).toBeGreaterThan(15);
  for (const href of found) {
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
  }
});
