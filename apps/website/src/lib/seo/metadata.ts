import type { Metadata } from "next";
import { business } from "@/config/business";
import { absoluteUrl, siteConfig } from "@/config/site";
import type { SeoFields } from "@/content/types";

interface PageMetadataInput extends SeoFields {
  /** Site path starting with `/`. Becomes the canonical URL. */
  path: string;
  noindex?: boolean;
  type?: "website" | "article";
}

/** Static social sharing image (public/og.png), so it works on hosts without a server. */
const socialImage = {
  url: absoluteUrl("/og.png"),
  width: 1200,
  height: 630,
  alt: business.name,
};

/** Consistent title, description, canonical and social metadata for a page. */
export function buildMetadata({
  title,
  description,
  path,
  noindex = false,
  type = "website",
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type,
      url,
      title,
      description,
      siteName: business.name,
      locale: siteConfig.locale,
      images: [socialImage],
    },
    twitter: { card: "summary_large_image", title, description, images: [socialImage] },
  };
}
