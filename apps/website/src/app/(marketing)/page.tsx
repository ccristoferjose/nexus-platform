import type { Metadata } from "next";
import Link from "next/link";
import { Container, buttonClasses } from "@nexus/ui";
import { WhatsAppLink } from "@/components/layout/WhatsAppLink";
import { Section, SectionHeading } from "@/components/layout/Section";
import { CtaBand } from "@/components/sections/CtaBand";
import { FaqList } from "@/components/sections/FaqList";
import { HeroMedia } from "@/components/media/HeroMedia";
import { ServiceShowcase } from "@/components/sections/ServiceShowcase";
import { ProcessSteps } from "@/components/sections/ProcessSteps";
import { business, locationLabel } from "@/config/business";
import { primaryAction, serviceFinderAction } from "@/config/navigation";
import { getPublishedArticles } from "@/content/blog";
import { generalFaqs } from "@/content/faqs";
import { heroMedia } from "@/content/media";
import { consultationProcess, valueProposition } from "@/content/process";
import { customerSegments } from "@/content/segments";
import { getServicesByIds, servicePath } from "@/content/services";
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

      {/* Hero: headline and actions first, then the media panel */}
      <div className="border-b border-border bg-surface">
        <Container className="pt-12 pb-10 sm:pt-16 sm:pb-14 lg:pt-20">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <div className="flex flex-col gap-6">
              <p className="eyebrow">
                {business.shortName} · {business.descriptor}
              </p>
              <h1 className="text-display">
                Su crecimiento comienza con decisiones financieras inteligentes.
              </h1>
            </div>
            <div className="flex flex-col gap-6">
              <p className="text-lead text-muted">
                Contabilidad, asesoría y soluciones tributarias para personas y empresas.
              </p>
              <div className="flex flex-wrap gap-3">
                <WhatsAppLink placement="hero" icon className={buttonClasses({ size: "lg" })} />
                <Link href="/servicios" className={buttonClasses({ variant: "secondary", size: "lg" })}>
                  Explorar servicios
                </Link>
              </div>
              <Link href={primaryAction.href} className="link self-start">
                {primaryAction.label} por formulario
              </Link>
              <p className="text-sm text-muted">Atendemos desde {locationLabel}.</p>
            </div>
          </div>

          <div className="relative mt-10 lg:mt-14">
            <div className="relative aspect-[4/3] overflow-clip rounded-xl bg-primary sm:aspect-[16/9] lg:aspect-[21/9]">
              <HeroMedia poster={heroMedia.poster} video={heroMedia.video} />
            </div>
            <p className="on-dark mt-3 rounded-lg bg-primary p-6 font-heading text-xl font-semibold leading-snug text-on-dark sm:absolute sm:bottom-5 sm:left-5 sm:mt-0 sm:max-w-xs lg:max-w-sm lg:p-8 lg:text-2xl">
              {business.slogan}
            </p>
          </div>
        </Container>
      </div>

      {/* Service categories */}
      <Section labelledBy="servicios-titulo">
        <SectionHeading
          reveal
          id="servicios-titulo"
          eyebrow="Servicios"
          title="Tres formas de acompañarle"
          lead="Elija el área que corresponde a lo que necesita hoy."
        />
        <div className="mt-12 lg:mt-4">
          <ServiceShowcase />
        </div>
      </Section>

      {/* Customer solutions */}
      <Section tone="surface" labelledBy="soluciones-titulo">
        <SectionHeading
          reveal
          id="soluciones-titulo"
          eyebrow="Soluciones por tipo de cliente"
          title="Un servicio acorde con su situación"
          lead="Cada cliente tiene necesidades distintas. Ubique su caso y vea por dónde empezar."
        />
        {/*
          Bento: the four client types share equal weight; the guided finder
          is the tall tile for visitors who do not see their case.
        */}
        <div data-reveal-group className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {customerSegments.map((segment, index) => (
            <article
              key={segment.id}
              data-reveal="fade"
              className="flex flex-col gap-4 rounded-lg border border-border bg-background p-7 lg:p-8"
            >
              <p aria-hidden="true" className="font-heading text-sm font-semibold text-secondary">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="text-subheading">{segment.name}</h3>
              <p className="text-muted">{segment.description}</p>
              <ul className="mt-auto flex flex-col border-t border-border pt-3">
                {getServicesByIds(segment.services).map((service) => (
                  <li key={service.id}>
                    <Link
                      href={servicePath(service)}
                      className="group flex min-h-9 items-center justify-between gap-4 font-medium text-primary hover:text-secondary"
                    >
                      {service.name}
                      <span aria-hidden="true" className="text-secondary transition-transform duration-200 group-hover:translate-x-1">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
          <aside
            data-reveal="fade"
            aria-labelledby="buscador-titulo"
            className="on-dark relative flex flex-col justify-between gap-10 overflow-clip rounded-lg bg-primary p-7 md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:p-8"
          >
            <div aria-hidden="true" className="absolute -right-20 -bottom-20 size-64 rounded-full bg-primary-soft lg:bg-secondary" />
            <div className="relative flex flex-col gap-4">
              <p className="eyebrow">Cuestionario guiado</p>
              <h3 id="buscador-titulo" className="text-heading">
                ¿No está seguro de qué servicio necesita?
              </h3>
              <p className="text-lead text-on-dark-muted">
                Responda cinco preguntas sencillas y le sugeriremos por dónde empezar. No le
                pediremos datos personales.
              </p>
            </div>
            <Link
              href={serviceFinderAction.href}
              className={buttonClasses({ variant: "on-dark-solid", size: "lg", className: "relative self-start" })}
            >
              {serviceFinderAction.label}
            </Link>
          </aside>
        </div>
      </Section>

      {/* Value proposition */}
      <Section tone="dark" labelledBy="valor-titulo" className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-20">
        <SectionHeading
          reveal
          id="valor-titulo"
          eyebrow="Por qué NEXUS"
          title="Acompañamiento que le da claridad"
          size="title"
          className="lg:sticky lg:top-32 lg:self-start"
        />
        <ol data-reveal-group className="flex flex-col">
          {valueProposition.map((item, index) => (
            <li
              key={item.title}
              data-reveal="fade"
              className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 border-t border-primary-soft py-6 last:border-b sm:grid-cols-[4.5rem_minmax(0,1fr)]"
            >
              <span aria-hidden="true" className="font-heading text-2xl font-extrabold leading-tight text-accent sm:text-3xl">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-subheading">{item.title}</h3>
                <p className="text-on-dark-muted">{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {/* Consultation process */}
      <Section labelledBy="proceso-titulo">
        <SectionHeading
          reveal
          id="proceso-titulo"
          eyebrow="Cómo trabajamos"
          title="De la primera consulta a una propuesta a su medida"
        />
        <div className="mt-12">
          <ProcessSteps steps={consultationProcess} layout="row" reveal />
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
