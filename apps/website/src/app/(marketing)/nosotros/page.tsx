import type { Metadata } from "next";
import { DraftNotice } from "@/components/layout/DraftNotice";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionHeading } from "@/components/layout/Section";
import { CtaBand } from "@/components/sections/CtaBand";
import { business, locationLabel } from "@/config/business";
import { valueProposition } from "@/content/process";
import { buildMetadata } from "@/lib/seo/metadata";

const path = "/nosotros";
const { about, approvals } = business;

export const metadata: Metadata = buildMetadata({
  title: "Nosotros: firma de contabilidad y finanzas en San José Pinula",
  description:
    "Conozca a NEXUS Contabilidad & Finanzas, firma de contabilidad y asesoría financiera y tributaria en San José Pinula, Guatemala, y su forma de trabajar.",
  path,
  noindex: !approvals.aboutPage,
});

const commitments = [
  "Escuchar su caso antes de proponer un servicio.",
  "Explicar cada tema en un lenguaje claro.",
  "Definir con usted el alcance del servicio desde el inicio.",
  "Tratar su información con reserva y solicitarla únicamente por canales adecuados.",
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Nosotros" }]}
        currentPath={path}
        title="Nosotros"
        lead={business.slogan}
      />

      <Section labelledBy="identidad" className="flex flex-col gap-10">
        {approvals.aboutPage ? null : (
          <DraftNotice>
            La misión, la visión, los valores y las credenciales profesionales se publicarán
            cuando la firma los confirme.
          </DraftNotice>
        )}
        <div className="flex max-w-prose flex-col gap-4">
          <h2 id="identidad" className="text-heading">
            Quiénes somos
          </h2>
          <p>
            {business.name} es una firma de contabilidad y asesoría financiera ubicada en{" "}
            {locationLabel}. Brindamos servicios contables, de asesoría financiera y tributaria,
            y de gestiones administrativas a personas, emprendedores y empresas.
          </p>
          <p>
            Buscamos ser un vínculo estratégico para nuestros clientes: que el cumplimiento de
            sus obligaciones esté en orden y que la información financiera les sirva para crecer.
          </p>
        </div>
      </Section>

      <Section tone="surface" labelledBy="enfoque">
        <SectionHeading id="enfoque" eyebrow="Enfoque profesional" title="Cómo entendemos nuestro trabajo" />
        <ul className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {valueProposition.map((item) => (
            <li key={item.title} className="flex flex-col gap-2 border-t-2 border-primary pt-5">
              <h3 className="text-subheading">{item.title}</h3>
              <p className="text-muted">{item.description}</p>
            </li>
          ))}
        </ul>
      </Section>

      {about.mission || about.vision ? (
        <Section labelledBy="mision-vision" className="grid gap-12 md:grid-cols-2">
          <h2 id="mision-vision" className="sr-only">
            Misión y visión
          </h2>
          {about.mission ? (
            <div className="flex flex-col gap-3">
              <h3 className="text-heading">Misión</h3>
              <p>{about.mission}</p>
            </div>
          ) : null}
          {about.vision ? (
            <div className="flex flex-col gap-3">
              <h3 className="text-heading">Visión</h3>
              <p>{about.vision}</p>
            </div>
          ) : null}
        </Section>
      ) : null}

      {about.values.length > 0 ? (
        <Section tone="surface" labelledBy="valores">
          <SectionHeading id="valores" title="Valores" />
          <ul className="mt-10 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {about.values.map((value) => (
              <li key={value.name} className="flex flex-col gap-2">
                <h3 className="text-subheading">{value.name}</h3>
                <p className="text-muted">{value.description}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section tone="dark" labelledBy="compromiso">
        <SectionHeading id="compromiso" eyebrow="Compromiso con nuestros clientes" title="Lo que puede esperar de nosotros" />
        <ul className="mt-10 grid gap-x-12 gap-y-5 md:grid-cols-2">
          {commitments.map((commitment) => (
            <li key={commitment} className="border-t border-primary-soft pt-4 text-lg">
              {commitment}
            </li>
          ))}
        </ul>
      </Section>

      {about.qualifications.length > 0 ? (
        <Section labelledBy="credenciales">
          <SectionHeading id="credenciales" title="Credenciales profesionales" />
          <ul className="mt-8 flex max-w-prose list-disc flex-col gap-2 pl-5">
            {about.qualifications.map((qualification) => (
              <li key={qualification}>{qualification}</li>
            ))}
          </ul>
        </Section>
      ) : null}

      <CtaBand />
    </>
  );
}
