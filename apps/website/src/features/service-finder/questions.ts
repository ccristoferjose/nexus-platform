/**
 * Service finder questionnaire. Answers are categorical, stay in the
 * browser's memory and are never stored or sent anywhere.
 */

export const questions = [
  {
    id: "clientType",
    title: "¿Es una persona individual o representa a una empresa?",
    options: [
      { value: "individual", label: "Soy una persona individual" },
      { value: "company", label: "Represento a una empresa" },
    ],
  },
  {
    id: "registration",
    title: "¿Actualmente cuenta con registro tributario?",
    help: "Seleccione la opción que mejor describe su situación actual.",
    options: [
      { value: "small_taxpayer", label: "Sí, como pequeño contribuyente" },
      { value: "other_regime", label: "Sí, bajo otro régimen" },
      { value: "none", label: "Todavía no" },
      { value: "unsure", label: "No estoy seguro" },
    ],
  },
  {
    id: "activity",
    title: "¿Qué tipo de actividad económica realiza?",
    options: [
      { value: "services", label: "Presto servicios profesionales o técnicos" },
      { value: "commerce", label: "Vendo productos o tengo un comercio" },
      { value: "starting", label: "Estoy por iniciar un negocio" },
      { value: "other", label: "Otra actividad" },
    ],
  },
  {
    id: "need",
    title: "¿Qué tipo de apoyo necesita?",
    options: [
      { value: "accounting", label: "Que lleven mi contabilidad" },
      { value: "tax", label: "Comprender y cumplir mis obligaciones tributarias" },
      { value: "financial", label: "Organizar mis finanzas o planificar el crecimiento" },
      { value: "procedure", label: "Realizar un trámite" },
      { value: "unsure", label: "No estoy seguro" },
    ],
  },
  {
    id: "frequency",
    title: "¿Busca asistencia puntual o un servicio recurrente?",
    options: [
      { value: "one_time", label: "Asistencia puntual" },
      { value: "recurring", label: "Servicio recurrente" },
      { value: "unsure", label: "Aún no lo sé" },
    ],
  },
] as const;

export type Question = (typeof questions)[number];
export type QuestionId = Question["id"];

export type Answers = {
  [Q in Question as Q["id"]]: Q["options"][number]["value"];
};

export type PartialAnswers = Partial<Answers>;

export function isComplete(answers: PartialAnswers): answers is Answers {
  return questions.every((question) => answers[question.id] !== undefined);
}
