import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonClasses } from "@nexus/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionHeading } from "@/components/layout/Section";
import { WhatsAppLink } from "@/components/layout/WhatsAppLink";
import { CtaBand } from "@/components/sections/CtaBand";
import { ServiceLinkList } from "@/components/services/ServiceLinkList";
import { primaryAction, serviceFinderAction } from "@/config/navigation";
import {
  categoryPath,
  getCategory,
  getServicesByCategory,
  serviceCategories,
} from "@/content/services";
import { buildMetadata } from "@/lib/seo/metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceCategories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/servicios/[category]">): Promise<Metadata> {
  const category = getCategory((await params).category);
  if (!category) return {};
  return buildMetadata({ ...category.seo, path: categoryPath(category.slug) });
}

export default async function CategoryPage({ params }: PageProps<"/servicios/[category]">) {
  const category = getCategory((await params).category);
  if (!category) notFound();

  const services = getServicesByCategory(category.slug);
  const others = serviceCategories.filter((other) => other.slug !== category.slug);
  const path = categoryPath(category.slug);

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Servicios", href: "/servicios" }, { label: category.name }]}
        currentPath={path}
        eyebrow="Servicios"
        title={category.name}
        lead={category.summary}
      >
        <WhatsAppLink placement="category_page" icon className={buttonClasses()} />
        <Link href={primaryAction.href} className="link inline-flex min-h-11 items-center">
          {primaryAction.label}
        </Link>
      </PageHeader>

      <Section labelledBy="categoria-servicios">
        <div className="flex max-w-prose flex-col gap-4">
          {category.description.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <h2 id="categoria-servicios" className="mt-12 text-heading">
          Servicios de {category.name.toLowerCase()}
        </h2>
        <div className="mt-6">
          <ServiceLinkList services={services} />
        </div>
        <p className="mt-8 text-muted">
          ¿No está seguro de cuál le corresponde?{" "}
          <Link href={serviceFinderAction.href} className="link">
            {serviceFinderAction.label}
          </Link>
          .
        </p>
      </Section>

      <Section tone="surface" labelledBy="otras-categorias">
        <SectionHeading id="otras-categorias" title="Otras áreas de servicio" />
        <ul className="mt-8 grid gap-8 md:grid-cols-2">
          {others.map((other) => (
            <li key={other.slug} className="flex flex-col gap-2 border-t-2 border-primary pt-5">
              <h3 className="text-subheading">
                <Link href={categoryPath(other.slug)} className="hover:text-secondary">
                  {other.name}
                </Link>
              </h3>
              <p className="text-muted">{other.summary}</p>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand />
    </>
  );
}
