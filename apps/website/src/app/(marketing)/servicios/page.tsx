import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@nexus/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { CtaBand } from "@/components/sections/CtaBand";
import { ServiceLinkList } from "@/components/services/ServiceLinkList";
import { primaryAction, serviceFinderAction } from "@/config/navigation";
import { categoryPath, getServicesByCategory, serviceCategories } from "@/content/services";
import { buildMetadata } from "@/lib/seo/metadata";

const path = "/servicios";

export const metadata: Metadata = buildMetadata({
  title: "Servicios contables, de asesoría y gestiones en Guatemala",
  description:
    "Conozca los servicios de NEXUS en San José Pinula, Guatemala: contabilidad, asesoría financiera y tributaria, y gestiones para personas y empresas.",
  path,
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Servicios" }]}
        currentPath={path}
        title="Servicios"
        lead="Contabilidad, asesoría y gestiones para personas y empresas. Si ya sabe lo que busca, vaya directo al servicio; si no, le ayudamos a encontrarlo."
      >
        <Link href={primaryAction.href} className={buttonClasses()}>
          {primaryAction.label}
        </Link>
        <Link href={serviceFinderAction.href} className="link inline-flex min-h-11 items-center">
          {serviceFinderAction.label}
        </Link>
      </PageHeader>

      {serviceCategories.map((category, index) => (
        <Section
          key={category.slug}
          tone={index % 2 === 1 ? "surface" : "default"}
          labelledBy={`categoria-${category.slug}`}
        >
          <div className="flex max-w-3xl flex-col gap-3">
            <h2 id={`categoria-${category.slug}`} className="text-heading">
              <Link href={categoryPath(category.slug)} className="hover:text-secondary">
                {category.name}
              </Link>
            </h2>
            <p className="text-lead text-muted">{category.summary}</p>
            <p>
              <strong className="font-semibold text-primary">Elíjalo si: </strong>
              {category.whenToChoose}
            </p>
          </div>
          <div className="mt-8">
            <ServiceLinkList services={getServicesByCategory(category.slug)} />
          </div>
        </Section>
      ))}

      <CtaBand />
    </>
  );
}
