import type { MetadataRoute } from "next";
import { business } from "@/config/business";
import { absoluteUrl } from "@/config/site";
import { getPublishedArticles } from "@/content/blog";
import { categoryPath, serviceCategories, servicePath, services } from "@/content/services";

/** Indexable pages only: drafts and the empty blog are left out. */
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getPublishedArticles();
  const paths = [
    "/",
    "/servicios",
    ...serviceCategories.map((category) => categoryPath(category.slug)),
    ...services.map((service) => servicePath(service)),
    "/encuentre-su-servicio",
    "/contacto",
    ...(business.approvals.aboutPage ? ["/nosotros"] : []),
    ...(business.approvals.privacyPolicy ? ["/privacidad"] : []),
    ...(articles.length > 0 ? ["/blog"] : []),
  ];

  return [
    ...paths.map((path) => ({ url: absoluteUrl(path) })),
    ...articles.map((article) => ({
      url: absoluteUrl(`/blog/${article.slug}`),
      lastModified: article.updatedAt ?? article.publishedAt,
    })),
  ];
}
