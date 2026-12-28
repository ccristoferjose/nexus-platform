import type { Metadata } from "next";
import { buttonClasses } from "@nexus/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { WhatsAppLink } from "@/components/layout/WhatsAppLink";
import { business, locationLabel } from "@/config/business";
import { siteConfig } from "@/config/site";
import { LeadForm } from "@/features/lead-generation/LeadForm";
import { isLeadDeliveryConfigured } from "@/features/lead-generation/server/email-submitter";
import { buildMetadata } from "@/lib/seo/metadata";
import { buildWhatsAppUrl, formatWhatsAppNumber } from "@/lib/whatsapp";

const path = "/contacto";

export const metadata: Metadata = buildMetadata({
  title: "Contacto y solicitud de asesoría",
  description:
    "Solicite una asesoría contable, financiera o tributaria con NEXUS Contabilidad & Finanzas en San José Pinula, Guatemala. Cuéntenos su caso y le responderemos.",
  path,
});

export default function ContactPage() {
  const { contact, openingHours, location } = business;
  // The form needs the server API, which a static export does not have.
  const formAvailable = !siteConfig.staticExport && isLeadDeliveryConfigured();
  const whatsappUrl = buildWhatsAppUrl();
  const whatsappNumber = formatWhatsAppNumber();
  const hasDirectChannel = Boolean(contact.phone || contact.email || whatsappUrl);

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Contacto" }]}
        currentPath={path}
        title="Solicite una asesoría"
        lead="Escríbanos por WhatsApp o envíe el formulario. La firma revisará su solicitud y se comunicará con usted."
      />

      {whatsappUrl ? (
        <Section labelledBy="whatsapp-titulo">
          <div className="on-dark flex flex-col items-start gap-6 rounded-xl bg-primary p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex max-w-2xl flex-col gap-2">
              <p className="eyebrow">La vía más rápida</p>
              <h2 id="whatsapp-titulo" className="text-heading">
                Escríbanos por WhatsApp
              </h2>
              <p className="text-lead text-on-dark-muted">
                Cuéntenos de forma general lo que necesita y le responderemos por ese medio.
                {whatsappNumber ? ` Nuestro número es ${whatsappNumber}.` : null}
              </p>
            </div>
            <WhatsAppLink
              placement="contact_page"
              icon
              className={buttonClasses({ variant: "on-dark-solid", size: "lg", className: "shrink-0" })}
            />
          </div>
        </Section>
      ) : null}

      <Section tone="surface" className="grid gap-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20">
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
            {whatsappUrl ? (
              <div className="flex flex-col gap-1">
                <dt className="font-heading text-sm font-semibold text-primary">WhatsApp</dt>
                <dd>
                  <WhatsAppLink placement="contact_page" className="link">
                    {whatsappNumber ?? "Escribir por WhatsApp"}
                  </WhatsAppLink>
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
