import type { ProcessStep } from "./types";

/** The consultation journey a prospective client follows. */
export const consultationProcess: ProcessStep[] = [
  {
    title: "Identifique su necesidad",
    description:
      "Explore los servicios o responda el cuestionario para ubicar el apoyo que busca.",
  },
  {
    title: "Solicite una asesoría",
    description: "Envíe el formulario con una descripción general de su caso.",
  },
  {
    title: "Conversemos sobre su caso",
    description: "La firma se comunica con usted para comprender sus requerimientos.",
  },
  {
    title: "Reciba una propuesta",
    description: "Le presentamos una propuesta de servicio adaptada a su situación.",
  },
];

/** Confirmed value proposition of the firm. */
export const valueProposition: Array<{ title: string; description: string }> = [
  {
    title: "Atención profesional personalizada",
    description: "Cada cliente recibe un acompañamiento acorde con su actividad y sus necesidades.",
  },
  {
    title: "Claridad en sus números",
    description:
      "Explicamos los temas contables y financieros en un lenguaje que se entiende.",
  },
  {
    title: "Respaldo en sus obligaciones tributarias",
    description: "Le acompañamos para que atienda sus obligaciones con orden y a tiempo.",
  },
  {
    title: "Procesos organizados",
    description: "Trabajamos con pasos definidos para que usted sepa siempre qué sigue.",
  },
  {
    title: "Orientación financiera a su medida",
    description: "Las recomendaciones parten de la realidad y de los objetivos de su negocio.",
  },
];
