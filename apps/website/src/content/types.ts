/**
 * Content models. They are plain serializable data so a CMS or the future
 * API can provide the same shapes without changing the components.
 */

export type ServiceCategorySlug = "contabilidad" | "asesoria" | "gestiones";

export type CustomerSegmentId =
  | "pequenos_contribuyentes"
  | "personas_individuales"
  | "emprendedores"
  | "sociedades_anonimas";

export interface SeoFields {
  /** Unique page title, without the brand suffix. */
  title: string;
  /** Unique meta description, about 150 characters. */
  description: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface ProcessStep {
  title: string;
  description: string;
}

export interface ServiceCategory {
  slug: ServiceCategorySlug;
  name: string;
  /** One sentence for cards and navigation. */
  summary: string;
  /** Paragraphs for the category page. */
  description: string[];
  /** When this category is the right starting point. */
  whenToChoose: string;
  seo: SeoFields;
}

/** Stable identifier `<category>/<slug>`, also the URL tail. */
export type ServiceId = `${ServiceCategorySlug}/${string}`;

export interface Service {
  id: ServiceId;
  category: ServiceCategorySlug;
  slug: string;
  /** Controlled analytics value (`service_type`). */
  analyticsId: string;
  /** Full name, used as H1. */
  name: string;
  /** Short name for navigation, cards and selects. */
  shortName: string;
  /** One or two sentences for cards. */
  summary: string;
  overview: string[];
  audience: string[];
  problems: string[];
  benefits: string[];
  process: ProcessStep[];
  faqs: Faq[];
  related: ServiceId[];
  segments: CustomerSegmentId[];
  seo: SeoFields;
}

export interface CustomerSegment {
  id: CustomerSegmentId;
  name: string;
  description: string;
  /** Services most relevant to the segment, in order. */
  services: ServiceId[];
}

export type ArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] };

export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  /** ISO date. Must be the verified publication date. */
  publishedAt: string;
  updatedAt?: string;
  /** Verified author name. */
  author: string;
  body: ArticleBlock[];
  relatedServices: ServiceId[];
  seo: SeoFields;
}
