import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { WhatsAppLink } from "@/components/layout/WhatsAppLink";
import { business, locationLabel } from "@/config/business";
import { LeadForm } from "@/features/lead-generation/LeadForm";
import { isLeadDeliveryConfigured } from "@/features/lead-generation/server/email-submitter";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const path = "/contacto";

export const metadata: Metadata = buildMetadata({
  title: "Contacto y solicitud de asesoría",
  description:
    "Solicite una asesoría contable, financiera o tributaria con NEXUS Contabilidad & Finanzas en San José Pinula, Guatemala. Cuéntenos su caso y le responderemos.",
  path,
});

export default function ContactPage() {
  const { contact, openingHours, location } = business;
  const formAvailable = isLeadDeliveryConfigured();
  const hasDirectChannel = Boolean(contact.phone || contact.email || buildWhatsAppUrl());

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Contacto" }]}
        currentPath={path}
        title="Solicite una asesoría"
        lead="Cuéntenos de forma general lo que necesita. La firma revisará su solicitud y se comunicará con usted."
      />

      <Section className="grid gap-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20">
        <div className="flex flex-col gap-6">
          <h2 id="formulario-titulo" className="text-heading">
            Formulario de consulta
          </h2>
          {formAvailable ? (
            <LeadForm />
          ) : (
            <p role="note" className="rounded-md border border-muted bg-surface px-4 py-4">
              El formulario de consulta no está disponible en este momento.
              {hasDirectChannel
                ? " Puede comunicarse con la firma por los canales que aparecen en esta página."
                : " Estamos habilitando nuestros canales de contacto; vuelva a intentarlo pronto."}
            </p>
          )}
        </div>

        <aside aria-labelledby="canales-titulo" className="flex flex-col gap-6 lg:border-l lg:border-border lg:pl-12">
          <h2 id="canales-titulo" className="text-subheading">
            Otros canales
          </h2>
          <dl className="flex flex-col gap-5">
            {buildWhatsAppUrl() ? (
              <div className="flex flex-col gap-1">
                <dt className="font-heading text-sm font-semibold text-primary">WhatsApp</dt>
                <dd>
                  <WhatsAppLink placement="contact_page" className="link" />
                </dd>
              </div>
            ) : null}
            {contact.phone ? (
              <div className="flex flex-col gap-1">
                <dt className="font-heading text-sm font-semibold text-primary">Teléfono</dt>
                <dd>
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="link">
                    {contact.phone}
                  </a>
                </dd>
              </div>
            ) : null}
            {contact.email ? (
              <div className="flex flex-col gap-1">
                <dt className="font-heading text-sm font-semibold text-primary">Correo electrónico</dt>
                <dd>
                  <a href={`mailto:${contact.email}`} className="link">
                    {contact.email}
                  </a>
                </dd>
              </div>
            ) : null}
            <div className="flex flex-col gap-1">
              <dt className="font-heading text-sm font-semibold text-primary">Ubicación</dt>
              <dd>
                {location.streetAddress ? `${location.streetAddress}, ` : null}
                {locationLabel}
              </dd>
            </div>
            {openingHours.length > 0 ? (
              <div className="flex flex-col gap-1">
                <dt className="font-heading text-sm font-semibold text-primary">Horario de atención</dt>
                {openingHours.map((entry) => (
                  <dd key={entry.days}>
                    {entry.days}: {entry.hours}
                  </dd>
                ))}
              </div>
            ) : null}
          </dl>
          <p className="border-t border-border pt-5 text-sm text-muted">
            Por su seguridad, no envíe documentos, su NIT, estados financieros ni datos bancarios
            a través de este sitio.
          </p>
        </aside>
      </Section>
    </>
  );
}
