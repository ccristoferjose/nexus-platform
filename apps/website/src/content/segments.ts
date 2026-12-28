import type { CustomerSegment, CustomerSegmentId } from "./types";

export const customerSegments: CustomerSegment[] = [
  {
    id: "pequenos_contribuyentes",
    name: "Pequeños contribuyentes",
    description:
      "Apoyo para inscribirse, mantener su actividad en orden y comprender las obligaciones que le corresponden.",
    services: [
      "contabilidad/pequenos-contribuyentes",
      "gestiones/inscripcion-pequenos-contribuyentes",
      "gestiones/actualizacion-nit",
    ],
  },
  {
    id: "personas_individuales",
    name: "Personas individuales",
    description:
      "Contabilidad y orientación para profesionales independientes y personas con actividad económica propia.",
    services: [
      "contabilidad/personas-individuales",
      "asesoria/tributaria",
      "gestiones/actualizacion-nit",
    ],
  },
  {
    id: "emprendedores",
    name: "Emprendedores y pequeños negocios",
    description:
      "Acompañamiento para formalizar su negocio, organizar sus finanzas y comenzar con una contabilidad ordenada.",
    services: [
      "gestiones/inscripcion-pequenos-contribuyentes",
      "asesoria/financiera",
      "contabilidad/pequenos-contribuyentes",
    ],
  },
  {
    id: "sociedades_anonimas",
    name: "Sociedades anónimas",
    description:
      "Contabilidad estructurada, asesoría tributaria y apoyo en la gestión financiera de su empresa.",
    services: [
      "contabilidad/sociedades-anonimas",
      "asesoria/tributaria",
      "asesoria/financiera",
    ],
  },
];

export function getSegment(id: CustomerSegmentId): CustomerSegment | undefined {
  return customerSegments.find((segment) => segment.id === id);
}
