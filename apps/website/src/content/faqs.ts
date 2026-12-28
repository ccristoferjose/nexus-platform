import type { Faq } from "./types";

/**
 * General questions shown on the homepage. Answers describe how to work
 * with the firm and avoid regulatory statements; anything about tax or
 * accounting rules must be professionally reviewed before publication.
 */
export const generalFaqs: Faq[] = [
  {
    question: "¿Cómo sé qué servicio necesito?",
    answer:
      "Si no está seguro, responda el cuestionario «Encuentre su servicio»: en pocos pasos le sugerimos por dónde empezar. También puede solicitar una asesoría y contarnos su caso.",
  },
  {
    question: "¿Atienden tanto a personas como a empresas?",
    answer:
      "Sí. Trabajamos con pequeños contribuyentes, personas individuales, emprendedores y sociedades anónimas, y adaptamos el servicio a cada caso.",
  },
  {
    question: "¿Cómo solicito una asesoría?",
    answer:
      "Complete el formulario de contacto con una descripción general de lo que necesita. La firma revisará su solicitud y se comunicará con usted para conversar sobre su caso.",
  },
  {
    question: "¿Qué información debo compartir en el primer contacto?",
    answer:
      "Basta con sus datos de contacto y una descripción general de su necesidad. Por su seguridad, no envíe su NIT, estados financieros, datos bancarios ni documentos a través del sitio.",
  },
  {
    question: "¿El cuestionario define mi régimen o mis obligaciones?",
    answer:
      "No. El cuestionario ofrece una orientación inicial sobre los servicios que podrían interesarle. Cualquier determinación sobre su situación requiere la revisión de un profesional.",
  },
];
