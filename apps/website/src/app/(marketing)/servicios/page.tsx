import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses, cn } from "@nexus/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { WhatsAppLink } from "@/components/layout/WhatsAppLink";
import { CtaBand } from "@/components/sections/CtaBand";
import { CategoryVisual } from "@/components/services/CategoryVisual";
import { ServiceLinkList } from "@/components/services/ServiceLinkList";
import { serviceFinderAction } from "@/config/navigation";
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
        <WhatsAppLink placement="services_page" icon className={buttonClasses()} />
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
          <div className="grid gap-10 lg:grid-cols-3 lg:items-start lg:gap-16">
            <Link
              href={categoryPath(category.slug)}
              aria-hidden="true"
              tabIndex={-1}
              className={cn(
                "group relative block aspect-[16/10] overflow-clip rounded-xl lg:sticky lg:top-28 lg:aspect-[4/5]",
                index % 2 === 1 && "lg:order-last",
              )}
            >
              <CategoryVisual
                slug={category.slug}
                label={String(index + 1).padStart(2, "0")}
                sizes="(min-width: 64rem) 24rem, 100vw"
                zoomOnHover
              />
            </Link>
            <div className="lg:col-span-2">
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
            </div>
          </div>
        </Section>
      ))}

      <CtaBand />
    </>
  );
}
