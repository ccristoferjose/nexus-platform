import { afterEach, describe, expect, it, vi } from "vitest";

async function load(number: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_WHATSAPP_NUMBER", number);
  return import("@/lib/whatsapp");
}

afterEach(() => vi.unstubAllEnvs());

describe("buildWhatsAppUrl", () => {
  it("returns null when no number is configured", async () => {
    const { buildWhatsAppUrl } = await load("");
    expect(buildWhatsAppUrl()).toBeNull();
  });

  it("builds a wa.me link with a fixed, non-personal message", async () => {
    const { buildWhatsAppUrl, WHATSAPP_URL_PREFIX } = await load("+502 0000-0000");
    const url = buildWhatsAppUrl("Asesoría tributaria")!;
    expect(url.startsWith(`${WHATSAPP_URL_PREFIX}50200000000?text=`)).toBe(true);
    expect(decodeURIComponent(url.split("text=")[1]!)).toBe(
      "Hola, me gustaría recibir información sobre Asesoría tributaria.",
    );
  });
});
