import type { Metadata } from "next";
import { Container } from "@nexus/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { ServiceFinder } from "@/features/service-finder/ServiceFinder";
import { buildMetadata } from "@/lib/seo/metadata";

const path = "/encuentre-su-servicio";

export const metadata: Metadata = buildMetadata({
  title: "Encuentre su servicio contable o de asesoría",
  description:
    "Responda cinco preguntas y reciba una orientación inicial sobre el servicio contable, de asesoría o de gestiones de NEXUS que se ajusta a su situación.",
  path,
});

export default function ServiceFinderPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Encuentre su servicio" }]}
        currentPath={path}
        title="Encuentre su servicio"
        lead="Cinco preguntas para orientarle. No solicitamos datos personales y sus respuestas no se guardan."
      />
      <Container className="max-w-3xl py-12 sm:py-16">
        <ServiceFinder />
      </Container>
    </>
  );
}
