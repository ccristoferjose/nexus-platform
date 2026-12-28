import { test as base, expect, type Page } from "@playwright/test";

const COMMERCIAL_EVENTS = [
  "service_view",
  "service_finder_start",
  "service_finder_complete",
  "whatsapp_click",
  "consultation_start",
  "generate_lead",
];

export type DataLayerEvent = Record<string, string> & { event: string };

/** Commercial events currently in the page's dataLayer. */
export async function commercialEvents(page: Page): Promise<DataLayerEvent[]> {
  return page.evaluate((names) => {
    const layer = (window as unknown as { dataLayer?: unknown[] }).dataLayer ?? [];
    return layer.filter(
      (entry): entry is Record<string, string> & { event: string } =>
        typeof entry === "object" &&
        entry !== null &&
        names.includes((entry as { event?: string }).event ?? ""),
    );
  }, COMMERCIAL_EVENTS);
}

export async function setConsent(page: Page, value: "granted" | "denied") {
  await page.addInitScript((v) => {
    window.localStorage.setItem("nexus_analytics_consent", v);
  }, value);
}

/** Requests made to Google Tag Manager (all are blocked by the fixture). */
export const test = base.extend<{ gtmRequests: string[] }>({
  gtmRequests: [
    async ({ page }, use) => {
      const requests: string[] = [];
      await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => {
        requests.push(route.request().url());
        return route.abort();
      });
      await use(requests);
    },
    { auto: true },
  ],
});

export { expect };

export const SERVICE_PATHS = [
  "/servicios/contabilidad/pequenos-contribuyentes",
  "/servicios/contabilidad/personas-individuales",
  "/servicios/contabilidad/sociedades-anonimas",
  "/servicios/asesoria/financiera",
  "/servicios/asesoria/tributaria",
  "/servicios/gestiones/inscripcion-pequenos-contribuyentes",
  "/servicios/gestiones/actualizacion-nit",
  "/servicios/gestiones/otros-tramites",
];

export const KEY_PATHS = [
  "/",
  "/nosotros",
  "/servicios",
  "/servicios/contabilidad",
  "/servicios/asesoria/tributaria",
  "/encuentre-su-servicio",
  "/contacto",
  "/privacidad",
  "/blog",
];

export function isMobile(projectName: string): boolean {
  return projectName === "mobile";
}
