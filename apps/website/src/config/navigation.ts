import { hasPublishedArticles } from "@/content/blog";
import { categoryPath, serviceCategories } from "@/content/services";

export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

/**
 * The consultation form. WhatsApp (see components/layout/WhatsAppLink) is the
 * primary contact action; this is the alternative for visitors who prefer
 * to write a request. Use this label everywhere.
 */
export const primaryAction = {
  label: "Solicitar asesoría",
  href: "/contacto",
} as const;

export const serviceFinderAction = {
  label: "Encuentre su servicio",
  href: "/encuentre-su-servicio",
} as const;

const serviceItems: NavItem[] = serviceCategories.map((category) => ({
  label: category.name,
  href: categoryPath(category.slug),
}));

export const mainNavigation: NavItem[] = [
  { label: "Inicio", href: "/" },
  { label: "Nosotros", href: "/nosotros" },
  { label: "Servicios", href: "/servicios", children: serviceItems },
  // The blog link appears once a genuine article is published.
  ...(hasPublishedArticles() ? [{ label: "Blog", href: "/blog" }] : []),
  { label: "Contacto", href: "/contacto" },
];

export const footerServiceLinks: NavItem[] = [
  ...serviceItems,
  { label: serviceFinderAction.label, href: serviceFinderAction.href },
];

/** Builds the consultation URL with categorical context only. */
export function consultationHref(service?: string): string {
  const query = service ? new URLSearchParams({ servicio: service }).toString() : "";
  return query ? `${primaryAction.href}?${query}` : primaryAction.href;
}
