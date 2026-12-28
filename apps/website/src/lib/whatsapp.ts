import { business } from "@/config/business";

export const WHATSAPP_URL_PREFIX = "https://wa.me/";

/**
 * Builds the WhatsApp link, or `null` when no number is configured.
 * Every WhatsApp link on the site must come from this function: analytics
 * recognizes the channel by this URL prefix.
 *
 * The pre-filled message only names the service (a fixed, public value),
 * never anything the visitor typed.
 */
export function buildWhatsAppUrl(serviceName?: string): string | null {
  const number = business.contact.whatsappNumber;
  if (!number) return null;
  const message = serviceName
    ? `Hola, me gustaría recibir información sobre ${serviceName}.`
    : "Hola, me gustaría solicitar una asesoría.";
  return `${WHATSAPP_URL_PREFIX}${number}?text=${encodeURIComponent(message)}`;
}
