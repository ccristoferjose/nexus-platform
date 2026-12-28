import type { Lead } from "../schema";

export interface DeliverableLead extends Lead {
  reference: string;
}

/**
 * Server-side delivery boundary. Implementations deliver or persist a
 * validated lead and throw when they cannot. Swap the implementation
 * (email today, CRM or platform API later) without changing the handler.
 */
export interface LeadSubmitter {
  submit(lead: DeliverableLead): Promise<void>;
}
