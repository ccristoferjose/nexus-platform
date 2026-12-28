import type { ReactNode } from "react";
import type { Placement } from "@/lib/analytics/events";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface WhatsAppLinkProps {
  placement: Placement;
  /** Service context for the pre-filled message and analytics. */
  service?: { name: string; category: string; analyticsId: string };
  className?: string;
  children?: ReactNode;
}

/**
 * WhatsApp contact link. Renders nothing when no number is configured.
 * Clicks are measured by the delegated listener in AnalyticsProvider,
 * which reads the data attributes below.
 */
export function WhatsAppLink({ placement, service, className, children }: WhatsAppLinkProps) {
  const href = buildWhatsAppUrl(service?.name);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      data-placement={placement}
      data-service-category={service?.category}
      data-service-type={service?.analyticsId}
    >
      {children ?? "Escribir por WhatsApp"}
      <span className="sr-only"> (se abre en una ventana nueva)</span>
    </a>
  );
}
