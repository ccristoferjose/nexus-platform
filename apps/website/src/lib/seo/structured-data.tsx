import { business } from "@/config/business";
import { absoluteUrl } from "@/config/site";
import { servicePath } from "@/content/services";
import type { BlogArticle, Service } from "@/content/types";

/**
 * JSON-LD builders. Only confirmed business information is emitted;
 * unset fields (phone, address, hours...) are left out, never guessed.
 */

type JsonLd = Record<string, unknown>;

const ORGANIZATION_ID = absoluteUrl("/#organization");

function compact<T extends JsonLd>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== null && v !== undefined && v !== ""),
  ) as T;
}

export function organizationJsonLd(): JsonLd {
  const { location, contact, social, openingHours } = business;
  return compact({
    "@context": "https://schema.org",
    "@type": "AccountingService",
    "@id": ORGANIZATION_ID,
    name: business.name,
    description: business.description,
    slogan: business.slogan,
    url: absoluteUrl("/"),
    telephone: contact.phone,
    email: contact.email,
    address: compact({
      "@type": "PostalAddress",
      streetAddress: location.streetAddress,
      addressLocality: location.locality,
      addressRegion: location.region,
      addressCountry: location.countryCode,
    }),
    areaServed: { "@type": "Country", name: location.countryName },
    openingHours: openingHours.length > 0 ? openingHours.map((h) => `${h.days} ${h.hours}`) : null,
    sameAs: social.length > 0 ? social.map((s) => s.url) : null,
  });
}

export function websiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: business.name,
    url: absoluteUrl("/"),
    inLanguage: "es",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function serviceJsonLd(service: Service, categoryName: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    description: service.summary,
    serviceType: categoryName,
    url: absoluteUrl(servicePath(service)),
    provider: { "@id": ORGANIZATION_ID },
    areaServed: { "@type": "Country", name: business.location.countryName },
  };
}

export interface BreadcrumbItem {
  label: string;
  /** Omit for the current page. */
  href?: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[], currentPath: string): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.href ?? currentPath),
    })),
  };
}

export function blogPostingJsonLd(article: BlogArticle): JsonLd {
  return compact({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author: { "@type": "Person", name: article.author },
    publisher: { "@id": ORGANIZATION_ID },
    mainEntityOfPage: absoluteUrl(`/blog/${article.slug}`),
    inLanguage: "es",
  });
}

/** Renders a JSON-LD data block. `<` is escaped so content cannot close the tag. */
export function JsonLdScript({ data }: { data: JsonLd }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
