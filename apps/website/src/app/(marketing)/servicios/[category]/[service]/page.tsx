import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClasses } from "@nexus/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionHeading } from "@/components/layout/Section";
import { WhatsAppLink } from "@/components/layout/WhatsAppLink";
import { CtaBand } from "@/components/sections/CtaBand";
import { FaqList } from "@/components/sections/FaqList";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { ServiceLinkList } from "@/components/services/ServiceLinkList";
import { locationLabel } from "@/config/business";
import { consultationHref, primaryAction } from "@/config/navigation";
import {
  categoryPath,
  getCategory,
  getService,
  getServicesByIds,
  servicePath,
  services,
} from "@/content/services";
import { TrackServiceView } from "@/lib/analytics/TrackServiceView";
import { buildMetadata } from "@/lib/seo/metadata";
import { JsonLdScript, serviceJsonLd } from "@/lib/seo/structured-data";

type Props = PageProps<"/servicios/[category]/[service]">;

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ category: service.category, service: service.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, service: slug } = await params;
  const service = getService(category, slug);
  if (!service) return {};
  return buildMetadata({ ...service.seo, path: servicePath(service) });
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className="mt-[0.7em] h-px w-4 shrink-0 bg-secondary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function ServicePage({ params }: Props) {
  const { category: categorySlug, service: slug } = await params;
  const service = getService(categorySlug, slug);
  const category = getCategory(categorySlug);
  if (!service || !category) notFound();

  const path = servicePath(service);
  const related = getServicesByIds(service.related);
  const whatsappService = {
    name: service.name,
    category: service.category,
    analyticsId: service.analyticsId,
  };

  return (
    <>
      <TrackServiceView serviceCategory={service.category} serviceType={service.analyticsId} />
      <JsonLdScript data={serviceJsonLd(service, category.name)} />

      <PageHeader
        breadcrumbs={[
          { label: "Servicios", href: "/servicios" },
          { label: category.name, href: categoryPath(category.slug) },
          { label: service.shortName },
        ]}
        currentPath={path}
        eyebrow={category.name}
        title={service.name}
        lead={service.summary}
      >
        <WhatsAppLink
          placement="service_page"
          service={whatsappService}
          icon
          className={buttonClasses()}
        />
        <Link href={consultationHref(service.id)} className="link inline-flex min-h-11 items-center">
          {primaryAction.label}
        </Link>
      </PageHeader>

      <Section className="grid gap-14 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-20">
        <div className="flex flex-col gap-14">
          <section aria-labelledby="descripcion" className="flex max-w-prose flex-col gap-4">
            <h2 id="descripcion" className="text-heading">
              En qué consiste
            </h2>
            {service.overview.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className="text-muted">Servicio disponible desde {locationLabel}.</p>
          </section>

          <section aria-labelledby="para-quien" className="flex max-w-prose flex-col gap-5">
            <h2 id="para-quien" className="text-heading">
              ¿Para quién es este servicio?
            </h2>
            <BulletList items={service.audience} />
          </section>

          <section aria-labelledby="situaciones" className="flex max-w-prose flex-col gap-5">
            <h2 id="situaciones" className="text-heading">
              Situaciones que ayudamos a resolver
            </h2>
            <BulletList items={service.problems} />
          </section>

          <section aria-labelledby="proceso" className="flex flex-col gap-6">
            <h2 id="proceso" className="text-heading">
              Cómo trabajamos
            </h2>
            <ProcessSteps steps={service.process} />
          </section>
        </div>

        <aside aria-labelledby="beneficios" className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex flex-col gap-5 border-t-2 border-primary pt-6">
            <h2 id="beneficios" className="text-subheading">
              Lo que obtiene
            </h2>
            <BulletList items={service.benefits} />
            <WhatsAppLink
              placement="service_page"
              service={whatsappService}
              icon
              className={buttonClasses({ className: "mt-2" })}
            />
          </div>
        </aside>
      </Section>

      {service.faqs.length > 0 ? (
        <Section tone="surface" labelledBy="preguntas" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <SectionHeading id="preguntas" title="Preguntas frecuentes" />
          <FaqList faqs={service.faqs} />
        </Section>
      ) : null}

      {related.length > 0 ? (
        <Section labelledBy="relacionados">
          <SectionHeading id="relacionados" title="Servicios relacionados" />
          <div className="mt-8">
            <ServiceLinkList services={related} />
          </div>
        </Section>
      ) : null}

      <CtaBand
        title={`¿Le interesa ${service.name.charAt(0).toLowerCase()}${service.name.slice(1)}?`}
        description="Solicite una asesoría y conversemos sobre su caso. Le presentaremos una propuesta adaptada a su situación."
        service={service}
      />
    </>
  );
}
