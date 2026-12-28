import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/**
 * End-to-end tests run against a production build with test-only
 * configuration: a placeholder GTM id (requests to GTM are blocked by the
 * test fixture), a placeholder WhatsApp number and dummy email settings so
 * the consultation form renders. Tests mock POST /api/leads in the browser,
 * so no email is ever sent.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      NEXT_PUBLIC_SITE_URL: "https://nexuscf.gt",
      NEXT_PUBLIC_GTM_ID: "GTM-TEST000",
      NEXT_PUBLIC_WHATSAPP_NUMBER: "50200000000",
      CONTACT_RECIPIENT_EMAIL: "inbox@example.test",
      CONTACT_SENDER_EMAIL: "web@example.test",
      EMAIL_PROVIDER_API_KEY: "test-key-not-real",
    },
  },
});
