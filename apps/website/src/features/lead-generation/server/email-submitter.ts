import "server-only";
import { customerTypeOptions } from "../schema";
import { getServiceById } from "@/content/services";
import type { DeliverableLead, LeadSubmitter } from "./submitter";

const RESEND_ENDPOINT = "https://api.resend.com/emails";

interface EmailConfig {
  apiKey: string;
  recipient: string;
  sender: string;
}

function readEmailConfig(): EmailConfig | null {
  const apiKey = process.env.EMAIL_PROVIDER_API_KEY?.trim();
  const recipient = process.env.CONTACT_RECIPIENT_EMAIL?.trim();
  const sender = process.env.CONTACT_SENDER_EMAIL?.trim();
  return apiKey && recipient && sender ? { apiKey, recipient, sender } : null;
}

export function isLeadDeliveryConfigured(): boolean {
  return readEmailConfig() !== null;
}

/** Plain-text body: user content is never interpreted as HTML. */
function formatLead(lead: DeliverableLead): string {
  const customerType =
    customerTypeOptions.find((option) => option.value === lead.customerType)?.label ??
    lead.customerType;
  const service = lead.service ? (getServiceById(lead.service)?.name ?? lead.service) : "Sin definir";
  return [
    `Referencia: ${lead.reference}`,
    `Nombre: ${lead.name}`,
    `Correo: ${lead.email}`,
    `Teléfono: ${lead.phone || "No indicado"}`,
    `Tipo de cliente: ${customerType}`,
    `Servicio de interés: ${service}`,
    "",
    "Mensaje:",
    lead.message,
  ].join("\n");
}

/**
 * Delivers leads by email through the Resend HTTP API (no SDK dependency).
 * Returns `null` when the environment is not configured.
 */
export function createEmailSubmitter(): LeadSubmitter | null {
  const config = readEmailConfig();
  if (!config) return null;

  return {
    async submit(lead) {
      const response = await fetch(RESEND_ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": lead.reference,
        },
        body: JSON.stringify({
          from: config.sender,
          to: [config.recipient],
          reply_to: lead.email,
          subject: `Nueva solicitud de asesoría (${lead.reference})`,
          text: formatLead(lead),
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) {
        throw new Error(`Email provider responded with status ${response.status}`);
      }
    },
  };
}
