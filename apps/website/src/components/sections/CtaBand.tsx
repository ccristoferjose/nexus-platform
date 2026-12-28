import Link from "next/link";
import { buttonClasses } from "@nexus/ui";
import { WhatsAppLink } from "@/components/layout/WhatsAppLink";
import { Section } from "@/components/layout/Section";
import { consultationHref, primaryAction } from "@/config/navigation";
import type { Service } from "@/content/types";

interface CtaBandProps {
  title?: string;
  description?: string;
  /** Preselects the service in the consultation form. */
  service?: Service;
}

/** Closing call to action shared by every page. */
export function CtaBand({
  title = "Conversemos sobre lo que necesita",
  description = "Escríbanos por WhatsApp, cuéntenos su caso y le presentaremos una propuesta de servicio adaptada a su situación.",
  service,
}: CtaBandProps) {
  return (
    <Section labelledBy="cta-final">
      <div className="on-dark relative flex flex-col items-start gap-8 overflow-clip rounded-xl bg-primary p-8 sm:p-12 lg:flex-row lg:items-end lg:justify-between lg:p-16">
        <div aria-hidden="true" className="absolute -top-24 -right-16 size-72 rounded-full bg-primary-soft lg:bg-secondary" />
        <div className="relative flex max-w-2xl flex-col gap-4">
          <h2 id="cta-final" className="text-title">
            {title}
          </h2>
          <p className="text-lead text-on-dark-muted">{description}</p>
        </div>
        <div className="relative flex flex-wrap items-center gap-x-6 gap-y-3">
          <WhatsAppLink
            placement="cta_band"
            icon
            service={service ? { name: service.name, category: service.category, analyticsId: service.analyticsId } : undefined}
            className={buttonClasses({ variant: "on-dark-solid", size: "lg" })}
          />
          <Link
            href={consultationHref(service?.id)}
            className="inline-flex min-h-11 items-center font-medium text-on-dark underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            {primaryAction.label}
          </Link>
        </div>
      </div>
    </Section>
  );
}
