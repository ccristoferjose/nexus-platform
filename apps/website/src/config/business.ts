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
    /** Digits only, international format. Configured per environment. */
    whatsappNumber: digitsOnly(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER),
  },

  /** PENDING: verified operating hours. */
  openingHours: [] as OpeningHours[],

  /** PENDING: verified social profiles. */
  social: [] as SocialLink[],

  about: {
    /** PENDING: approved mission statement. */
    mission: null as string | null,
    /** PENDING: approved vision statement. */
    vision: null as string | null,
    /** PENDING: approved values. */
    values: [] as Array<{ name: string; description: string }>,
    /** PENDING: verified professional qualifications. */
    qualifications: [] as string[],
  },

  /**
   * Publication approvals. While `false`, the page is served with
   * `noindex` and shows a draft notice.
   */
  approvals: {
    aboutPage: false,
    privacyPolicy: false,
  },
};

export const locationLabel = `${business.location.locality}, ${business.location.countryName}`;
