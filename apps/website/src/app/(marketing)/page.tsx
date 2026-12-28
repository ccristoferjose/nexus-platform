import type { Metadata } from "next";
import Link from "next/link";
import { Container, buttonClasses } from "@nexus/ui";
import { Section, SectionHeading } from "@/components/layout/Section";
import { CtaBand } from "@/components/sections/CtaBand";
import { FaqList } from "@/components/sections/FaqList";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { business, locationLabel } from "@/config/business";
import { primaryAction, serviceFinderAction } from "@/config/navigation";
import { getPublishedArticles } from "@/content/blog";
import { generalFaqs } from "@/content/faqs";
import { consultationProcess, valueProposition } from "@/content/process";
import { customerSegments } from "@/content/segments";
import {
  categoryPath,
  getServicesByCategory,
  getServicesByIds,
  serviceCategories,
  servicePath,
} from "@/content/services";
import { buildMetadata } from "@/lib/seo/metadata";
import { JsonLdScript, organizationJsonLd, websiteJsonLd } from "@/lib/seo/structured-data";

export const metadata: Metadata = {
  ...buildMetadata({
    title: `${business.name} | Contabilidad y asesoría en San José Pinula, Guatemala`,
    description:
      "Contabilidad, asesoría financiera y tributaria, y gestiones para personas y empresas en San José Pinula, Guatemala. Solicite una asesoría con NEXUS.",
    path: "/",
  }),
  title: { absolute: `${business.name} | Contabilidad y asesoría en San José Pinula, Guatemala` },
};

export default function HomePage() {
  const articles = getPublishedArticles().slice(0, 3);

  return (
    <>
      <JsonLdScript data={organizationJsonLd()} />
      <JsonLdScript data={websiteJsonLd()} />

      {/* Hero */}
      <div className="border-b border-border bg-surface">
        <Container className="grid gap-10 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-stretch lg:gap-16 lg:py-24">
          <div className="flex flex-col justify-center gap-6">
            <p className="eyebrow">
              {business.shortName} · {business.descriptor}
            </p>
            <h1 className="text-display">
              Su crecimiento comienza con decisiones financieras inteligentes.
            </h1>
            <p className="max-w-xl text-lead text-muted">
              Contabilidad, asesoría y soluciones tributarias para personas y empresas.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href={primaryAction.href} className={buttonClasses({ size: "lg" })}>
                {primaryAction.label}
              </Link>
              <Link href="/servicios" className={buttonClasses({ variant: "secondary", size: "lg" })}>
                Explorar servicios
              </Link>
            </div>
            <p className="text-sm text-muted">Atendemos desde {locationLabel}.</p>
          </div>

          {/*
            Brand panel. It holds the confirmed slogan and a geometric motif
            until approved photography is available (see docs/architecture).
          */}
          <div className="on-dark relative flex min-h-64 flex-col justify-end overflow-hidden rounded-md bg-primary p-8 sm:p-10">
            <svg
              aria-hidden="true"
              viewBox="0 0 400 400"
              preserveAspectRatio="xMaxYMin slice"
              className="absolute inset-0 size-full"
              fill="none"
            >
              <g stroke="var(--color-primary-soft)" strokeWidth="1">
                <path d="M0 100h400M0 200h400M0 300h400M100 0v400M200 0v400M300 0v400" />
              </g>
              <path
                d="M220 150l70-60h60l50-50"
                stroke="var(--color-secondary)"
                strokeWidth="3"
              />
              <g fill="var(--color-accent)">
                <circle cx="220" cy="150" r="6" />
                <circle cx="290" cy="90" r="6" />
                <circle cx="350" cy="90" r="6" />
              </g>
              <circle cx="400" cy="40" r="6" fill="var(--color-secondary)" />
            </svg>
            <p className="relative max-w-xs font-heading text-2xl font-semibold leading-snug text-on-dark">
              {business.slogan}
            </p>
          </div>
        </Container>
      </div>

      {/* Service categories */}
      <Section labelledBy="servicios-titulo">
        <SectionHeading
          id="servicios-titulo"
          eyebrow="Servicios"
          title="Tres formas de acompañarle"
          lead="Elija el área que corresponde a lo que necesita hoy."
        />
        <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border">
          {serviceCategories.map((category) => (
            <li key={category.slug} className="flex flex-col gap-4 md:px-8 md:first:pl-0 md:last:pr-0">
              <h3 className="text-2xl font-bold">{category.name}</h3>
              <p className="text-muted">{category.summary}</p>
              <ul className="flex flex-col gap-1.5">
                {getServicesByCategory(category.slug).map((service) => (
                  <li key={service.id}>
                    <Link href={servicePath(service)} className="link">
                      {service.shortName}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={categoryPath(category.slug)}
                className="mt-auto inline-flex min-h-11 items-center pt-2 font-heading font-semibold text-primary underline-offset-4 hover:text-secondary hover:underline"
              >
                Ver {category.name.toLowerCase()} <span aria-hidden="true">&nbsp;→</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Customer solutions */}
      <Section tone="surface" labelledBy="soluciones-titulo">
        <SectionHeading
          id="soluciones-titulo"
          eyebrow="Soluciones por tipo de cliente"
          title="Un servicio acorde con su situación"
          lead="Cada cliente tiene necesidades distintas. Ubique su caso y vea por dónde empezar."
        />
        <ul className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {customerSegments.map((segment) => (
            <li key={segment.id} className="flex flex-col gap-3 border-t-2 border-primary pt-5">
              <h3 className="text-subheading">{segment.name}</h3>
              <p className="text-muted">{segment.description}</p>
              <ul className="flex flex-col gap-1.5">
                {getServicesByIds(segment.services).map((service) => (
                  <li key={service.id}>
                    <Link href={servicePath(service)} className="link">
                      {service.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      {/* Guided service discovery */}
      <Section tone="accent" labelledBy="buscador-titulo" className="flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="buscador-titulo" className="text-heading">
            ¿No está seguro de qué servicio necesita?
          </h2>
          <p className="text-lead text-text">
            Responda cinco preguntas sencillas y le sugeriremos por dónde empezar. No le
            pediremos datos personales.
          </p>
        </div>
        <Link
          href={serviceFinderAction.href}
          className={buttonClasses({ variant: "secondary", size: "lg", className: "shrink-0" })}
        >
          {serviceFinderAction.label}
        </Link>
      </Section>

      {/* Value proposition */}
      <Section tone="dark" labelledBy="valor-titulo">
        <SectionHeading
          id="valor-titulo"
          eyebrow="Por qué NEXUS"
          title="Acompañamiento que le da claridad"
        />
        <ul className="mt-12 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {valueProposition.map((item) => (
            <li key={item.title} className="flex flex-col gap-2 border-t border-primary-soft pt-5">
              <h3 className="text-subheading">{item.title}</h3>
              <p className="text-on-dark-muted">{item.description}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Consultation process */}
      <Section labelledBy="proceso-titulo">
        <SectionHeading
          id="proceso-titulo"
          eyebrow="Cómo trabajamos"
          title="De la primera consulta a una propuesta a su medida"
        />
        <div className="mt-12">
          <ProcessSteps steps={consultationProcess} layout="row" />
        </div>
      </Section>

      {/* Frequently asked questions */}
      <Section tone="surface" labelledBy="preguntas-titulo" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
        <SectionHeading
          id="preguntas-titulo"
          eyebrow="Preguntas frecuentes"
          title="Lo que suelen preguntarnos"
          lead={
            <>
              ¿Tiene otra duda?{" "}
              <Link href="/contacto" className="link">
                Escríbanos
              </Link>
              .
            </>
          }
        />
        <FaqList faqs={generalFaqs} />
      </Section>

      {/* Resources: only when genuine articles exist */}
      {articles.length > 0 ? (
        <Section labelledBy="recursos-titulo">
          <SectionHeading id="recursos-titulo" eyebrow="Recursos" title="Artículos recientes" />
          <ul className="mt-12 grid gap-10 md:grid-cols-3">
            {articles.map((article) => (
              <li key={article.slug} className="flex flex-col gap-2 border-t-2 border-primary pt-5">
                <p className="eyebrow">{article.category}</p>
                <h3 className="text-subheading">
                  <Link href={`/blog/${article.slug}`} className="hover:text-secondary">
                    {article.title}
                  </Link>
                </h3>
                <p className="text-muted">{article.excerpt}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <CtaBand />
    </>
  );
}
