import type { ReactNode } from "react";
import type { Placement } from "@/lib/analytics/events";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

interface WhatsAppLinkProps {
  placement: Placement;
  /** Service context for the pre-filled message and analytics. */
  service?: { name: string; category: string; analyticsId: string };
  className?: string;
  /** Show the WhatsApp glyph before the label (for button-like links). */
  icon?: boolean;
  children?: ReactNode;
}

export function WhatsAppIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 1.8a8.2 8.2 0 1 1-4.2 15.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.2 8.2 0 0 1 12 3.8Zm-3.3 4c-.2 0-.5 0-.7.3-.3.3-1 1-1 2.3 0 1.4 1 2.7 1.2 2.9.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5 0 1.7-.7 1.9-1.3.2-.7.2-1.2.2-1.3-.1-.1-.3-.2-.6-.300l-1.9-.900c-.3-.1-.5-.1-.7.200l-.9 1.100c-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.8-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.600l.5-.5.3-.500v-.500l-.9-2.100c-.2-.5-.4-.5-.6-.500h-.700Z" />
    </svg>
  );
}

/**
 * WhatsApp contact link. Renders nothing when no number is configured.
 * Clicks are measured by the delegated listener in AnalyticsProvider,
 * which reads the data attributes below.
 */
export function WhatsAppLink({ placement, service, className, icon = false, children }: WhatsAppLinkProps) {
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
      {icon ? <WhatsAppIcon /> : null}
      {children ?? "Escribir por WhatsApp"}
      <span className="sr-only"> (se abre en una ventana nueva)</span>
    </a>
  );
}
