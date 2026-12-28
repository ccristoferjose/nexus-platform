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
  description = "Cuéntenos su caso y le presentaremos una propuesta de servicio adaptada a su situación.",
  service,
}: CtaBandProps) {
  return (
    <Section tone="surface" labelledBy="cta-final" className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex max-w-2xl flex-col gap-3">
        <h2 id="cta-final" className="text-heading">
          {title}
        </h2>
        <p className="text-lead text-muted">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          href={consultationHref(service?.id)}
          className={buttonClasses({ size: "lg" })}
        >
          {primaryAction.label}
        </Link>
        <WhatsAppLink
          placement="cta_band"
          service={service ? { name: service.name, category: service.category, analyticsId: service.analyticsId } : undefined}
          className="link inline-flex min-h-11 items-center"
        />
      </div>
    </Section>
  );
}
