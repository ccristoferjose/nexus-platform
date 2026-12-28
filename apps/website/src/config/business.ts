/**
 * Business information: the single source for every place the site shows it.
 *
 * Only confirmed facts hold values. Anything still to be confirmed by NEXUS
 * is `null` (or an empty list) and the interface omits it; nothing here may
 * be filled with assumed data. See docs/architecture/pending-business-information.md.
 */

export interface SocialLink {
  label: string;
  url: string;
}

export interface OpeningHours {
  /** Human-readable days, e.g. "Lunes a viernes". */
  days: string;
  /** Human-readable hours, e.g. "8:00 a 17:00". */
  hours: string;
}

function digitsOnly(value: string | undefined): string | null {
  const digits = value?.replace(/\D/g, "") ?? "";
  return digits.length >= 8 ? digits : null;
}

export const business = {
  name: "NEXUS Contabilidad & Finanzas",
  shortName: "NEXUS",
  descriptor: "Contabilidad & Finanzas",
  slogan: "Su vínculo estratégico para el crecimiento y cumplimiento financiero.",
  description:
    "Firma de contabilidad, asesoría financiera y asesoría tributaria para personas, emprendedores y empresas en San José Pinula, Guatemala.",

  location: {
    locality: "San José Pinula",
    region: "Guatemala",
    countryCode: "GT",
    countryName: "Guatemala",
    /** PENDING: street address to be confirmed. */
    streetAddress: null as string | null,
  },

  contact: {
    /** PENDING: display format, e.g. "+502 0000 0000". */
    phone: null as string | null,
    /** PENDING. */
    email: null as string | null,
    /**
     * WhatsApp is the firm's main contact channel. Digits only, international
     * format. `NEXT_PUBLIC_WHATSAPP_NUMBER` overrides it per environment.
     */
    whatsappNumber: digitsOnly(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) ?? "50253512138",
  },

  /** PENDING: verified operating hours. */
  openingHours: [] as OpeningHours[],

  /** PENDING: verified social profiles. */
  social: [] as SocialLink[],

  /** Corporate identity, published on the Nosotros page. */
  about: {
    purpose:
      "Transformar la complejidad contable y financiera en claridad, confianza y oportunidades de crecimiento." as
        | string
        | null,
    mission:
      "Brindar soluciones contables, financieras y tributarias mediante un acompañamiento profesional, personalizado y confiable, facilitando el cumplimiento de las obligaciones de nuestros clientes y contribuyendo al crecimiento sostenible de sus negocios." as
        | string
        | null,
    vision:
      "Ser una firma de referencia en servicios contables y financieros en Guatemala, reconocida por su excelencia profesional, innovación tecnológica y capacidad para transformar la gestión financiera en una herramienta estratégica de crecimiento empresarial." as
        | string
        | null,
    valueProposition:
      "Ofrecer un acompañamiento contable y financiero que permita a personas y empresas concentrarse en su crecimiento, mientras NEXUS les ayuda a gestionar sus obligaciones y tomar decisiones informadas." as
        | string
        | null,
    values: [
      {
        name: "Integridad",
        description: "Actuar con ética, honestidad y transparencia en cada relación profesional.",
      },
      {
        name: "Compromiso",
        description:
          "Acompañar a cada cliente con responsabilidad y dedicación, comprendiendo sus necesidades.",
      },
      {
        name: "Excelencia",
        description: "Buscar la calidad, precisión y mejora continua en cada servicio prestado.",
      },
      {
        name: "Confidencialidad",
        description: "Proteger la información contable, financiera y personal de cada cliente.",
      },
      {
        name: "Innovación",
        description:
          "Incorporar conocimientos, metodologías y tecnologías que mejoren la experiencia del cliente.",
      },
      {
        name: "Crecimiento compartido",
        description:
          "Impulsar el desarrollo sostenible de los clientes mediante decisiones financieras informadas.",
      },
    ] as Array<{ name: string; description: string }>,
    /** PENDING: verified professional qualifications. */
    qualifications: [] as string[],
  },

  /**
   * Publication approvals. While `false`, the page is served with
   * `noindex` and shows a draft notice.
   */
  approvals: {
    aboutPage: true,
    privacyPolicy: false,
  },
};

export const locationLabel = `${business.location.locality}, ${business.location.countryName}`;
