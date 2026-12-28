import type { CustomerSegmentId, ServiceId } from "@/content/types";
import type { RecommendationType } from "@/lib/analytics/events";
import type { Answers } from "./questions";

/**
 * Recommendation rules, evaluated top to bottom: the first rule whose
 * conditions all match wins. To change the finder's behaviour, edit this
 * list; no component changes are needed.
 *
 * Rules suggest where to start a conversation. They must never assert a
 * tax regime or an obligation for the visitor.
 */

export interface RecommendationRule {
  /** For each listed question, the answer must be one of the values. Omitted questions match anything. */
  when: { [Q in keyof Answers]?: ReadonlyArray<Answers[Q]> };
  type: RecommendationType;
  /** Main suggested service, or `null` for a personalized consultation. */
  primary: ServiceId | null;
  /** Other services worth a look, in order. */
  secondary: ServiceId[];
}

export const recommendationRules: RecommendationRule[] = [
  // --- Procedures -----------------------------------------------------------
  {
    when: { need: ["procedure"], clientType: ["individual"], registration: ["none"] },
    type: "administrative",
    primary: "gestiones/inscripcion-pequenos-contribuyentes",
    secondary: ["contabilidad/pequenos-contribuyentes", "asesoria/tributaria"],
  },
  {
    when: { need: ["procedure"], registration: ["small_taxpayer", "other_regime"] },
    type: "administrative",
    primary: "gestiones/actualizacion-nit",
    secondary: ["gestiones/otros-tramites"],
  },
  {
    when: { need: ["procedure"] },
    type: "administrative",
    primary: "gestiones/otros-tramites",
    secondary: ["gestiones/actualizacion-nit", "asesoria/tributaria"],
  },

  // --- Advisory -------------------------------------------------------------
  {
    when: { need: ["financial"], clientType: ["company"] },
    type: "financial_advisory",
    primary: "asesoria/financiera",
    secondary: ["contabilidad/sociedades-anonimas", "asesoria/tributaria"],
  },
  {
    when: { need: ["financial"] },
    type: "financial_advisory",
    primary: "asesoria/financiera",
    secondary: ["asesoria/tributaria"],
  },
  {
    when: { need: ["tax"], clientType: ["company"], frequency: ["recurring"] },
    type: "tax_advisory",
    primary: "asesoria/tributaria",
    secondary: ["contabilidad/sociedades-anonimas"],
  },
  {
    when: { need: ["tax"], registration: ["small_taxpayer"], frequency: ["recurring"] },
    type: "tax_advisory",
    primary: "asesoria/tributaria",
    secondary: ["contabilidad/pequenos-contribuyentes"],
  },
  {
    when: { need: ["tax"], frequency: ["recurring"] },
    type: "tax_advisory",
    primary: "asesoria/tributaria",
    secondary: ["contabilidad/personas-individuales"],
  },
  {
    when: { need: ["tax"] },
    type: "tax_advisory",
    primary: "asesoria/tributaria",
    secondary: ["asesoria/financiera"],
  },

  // --- Accounting -----------------------------------------------------------
  {
    when: { need: ["accounting"], clientType: ["company"] },
    type: "accounting_corporate",
    primary: "contabilidad/sociedades-anonimas",
    secondary: ["asesoria/tributaria", "asesoria/financiera"],
  },
  {
    when: { need: ["accounting"], registration: ["small_taxpayer"] },
    type: "accounting_small_taxpayer",
    primary: "contabilidad/pequenos-contribuyentes",
    secondary: ["asesoria/tributaria"],
  },
  {
    when: { need: ["accounting"], registration: ["other_regime"] },
    type: "accounting_individual",
    primary: "contabilidad/personas-individuales",
    secondary: ["asesoria/tributaria"],
  },
  {
    // Not registered yet: registration comes before bookkeeping.
    when: { need: ["accounting"], registration: ["none"] },
    type: "administrative",
    primary: "gestiones/inscripcion-pequenos-contribuyentes",
    secondary: ["contabilidad/pequenos-contribuyentes", "asesoria/tributaria"],
  },

  // --- Starting out, unsure what is needed ----------------------------------
  {
    when: { activity: ["starting"] },
    type: "personalized_consultation",
    primary: null,
    secondary: ["gestiones/inscripcion-pequenos-contribuyentes", "asesoria/financiera"],
  },
];

/** Used when no rule matches. */
export const fallbackRule: Omit<RecommendationRule, "when"> = {
  type: "personalized_consultation",
  primary: null,
  secondary: [],
};

/** Visitor-facing explanation for each recommendation type. */
export const recommendationCopy: Record<RecommendationType, { title: string; description: string }> =
  {
    accounting_small_taxpayer: {
      title: "Contabilidad para pequeños contribuyentes",
      description:
        "Por lo que nos indica, le sería útil un acompañamiento continuo para mantener en orden su actividad como pequeño contribuyente.",
    },
    accounting_individual: {
      title: "Contabilidad para personas individuales",
      description:
        "Por lo que nos indica, le sería útil un servicio de contabilidad adaptado a su actividad como persona individual.",
    },
    accounting_corporate: {
      title: "Contabilidad para empresas",
      description:
        "Por lo que nos indica, su empresa podría beneficiarse de un servicio de contabilidad estructurado y continuo.",
    },
    financial_advisory: {
      title: "Asesoría financiera",
      description:
        "Por lo que nos indica, una asesoría financiera puede ayudarle a entender sus números y planificar sus próximos pasos.",
    },
    tax_advisory: {
      title: "Asesoría tributaria",
      description:
        "Por lo que nos indica, conviene revisar su caso con un profesional para aclarar sus obligaciones tributarias.",
    },
    administrative: {
      title: "Acompañamiento en trámites",
      description:
        "Por lo que nos indica, podemos acompañarle en la gestión que necesita. En la primera conversación confirmaremos qué trámite corresponde a su caso.",
    },
    personalized_consultation: {
      title: "Una asesoría personalizada",
      description:
        "Su caso merece una conversación. Cuéntenos su situación y le orientaremos sobre el servicio que mejor se ajusta a lo que necesita.",
    },
  };

/** Segment reported to analytics (categorical, derived, never the raw answers). */
export function deriveSegment(answers: Answers): CustomerSegmentId {
  if (answers.clientType === "company") return "sociedades_anonimas";
  if (answers.registration === "small_taxpayer") return "pequenos_contribuyentes";
  if (answers.activity === "starting") return "emprendedores";
  return "personas_individuales";
}
