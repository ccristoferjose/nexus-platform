import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@nexus/ui";
import { DraftNotice } from "@/components/layout/DraftNotice";
import { PageHeader } from "@/components/layout/PageHeader";
import { business } from "@/config/business";
import { ConsentPreferences } from "@/lib/analytics/AnalyticsProvider";
import { buildMetadata } from "@/lib/seo/metadata";

const path = "/privacidad";

export const metadata: Metadata = buildMetadata({
  title: "Política de privacidad",
  description:
    "Conozca qué información recopila el sitio de NEXUS Contabilidad & Finanzas, con qué finalidad se utiliza y cómo puede decidir sobre la analítica.",
  path,
  noindex: !business.approvals.privacyPolicy,
});

/**
 * Structure aligned with what the site actually does. The legal wording
 * must be reviewed and approved by NEXUS before production publication
 * (set `business.approvals.privacyPolicy`).
 */
export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Política de privacidad" }]}
        currentPath={path}
        title="Política de privacidad"
        lead={`Cómo trata ${business.name} la información que usted comparte a través de este sitio.`}
      />
      <Container className="py-12 sm:py-16">
        <div className="flex max-w-prose flex-col gap-10 [&_h2]:text-heading [&_section]:flex [&_section]:flex-col [&_section]:gap-4 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
          {business.approvals.privacyPolicy ? null : (
            <DraftNotice>
              Este texto describe el funcionamiento actual del sitio y está pendiente de
              aprobación final por parte de la firma.
            </DraftNotice>
          )}

          <section aria-labelledby="datos">
            <h2 id="datos">Información que recopilamos</h2>
            <p>
              El sitio solo recopila la información que usted escribe en el formulario de
              consulta:
            </p>
            <ul>
              <li>Nombre completo.</li>
              <li>Correo electrónico.</li>
              <li>Teléfono, si decide indicarlo.</li>
              <li>Tipo de cliente y servicio de interés.</li>
              <li>La descripción de su necesidad.</li>
            </ul>
            <p>
              El cuestionario «Encuentre su servicio» no solicita datos personales; sus
              respuestas permanecen en su navegador y no se almacenan.
            </p>
          </section>

          <section aria-labelledby="finalidad">
            <h2 id="finalidad">Para qué la utilizamos</h2>
            <p>
              Utilizamos la información del formulario únicamente para responder a su solicitud
              y comunicarnos con usted al respecto. No la vendemos ni la compartimos con
              terceros con fines publicitarios.
            </p>
            <p>
              Para entregar su solicitud a la firma utilizamos un proveedor de envío de correo
              electrónico, que procesa el mensaje en nuestro nombre.
            </p>
          </section>

          <section aria-labelledby="no-enviar">
            <h2 id="no-enviar">Información que no debe enviar por este sitio</h2>
            <p>
              Por su seguridad, no incluya en el formulario su NIT, documentos de identificación,
              estados financieros, datos bancarios ni documentación contable. Si esa información
              llega a ser necesaria, la firma la solicitará por un canal adecuado.
            </p>
          </section>

          <section aria-labelledby="analitica">
            <h2 id="analitica">Analítica del sitio</h2>
            <p>
              Con su aceptación, utilizamos Google Tag Manager y Google Analytics 4 para conocer
              de forma agregada cómo se usa el sitio: qué páginas y servicios se consultan y
              cuántas solicitudes se envían. Estas herramientas pueden utilizar cookies.
            </p>
            <p>
              No enviamos a estas herramientas su nombre, correo, teléfono, el contenido de su
              mensaje ni sus respuestas al cuestionario. Si usted rechaza la analítica, estas
              herramientas no se cargan.
            </p>
            <p>
              Su preferencia se guarda en su navegador (almacenamiento local) y puede cambiarla
              en cualquier momento:
            </p>
            <ConsentPreferences />
          </section>

          <section aria-labelledby="conservacion">
            <h2 id="conservacion">Conservación y derechos</h2>
            <p>
              Conservamos su solicitud durante el tiempo necesario para atenderla. Puede pedir
              que actualicemos o eliminemos sus datos de contacto escribiéndonos a través de la{" "}
              <Link href="/contacto" className="link">
                página de contacto
              </Link>
              .
            </p>
          </section>

          <section aria-labelledby="cambios">
            <h2 id="cambios">Cambios en esta política</h2>
            <p>
              Si el sitio cambia la forma en que trata la información, actualizaremos esta
              página para reflejarlo.
            </p>
          </section>
        </div>
      </Container>
    </>
  );
}
