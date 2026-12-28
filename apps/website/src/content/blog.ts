import type { BlogArticle } from "./types";

/**
 * Published articles. Empty until NEXUS provides genuine, reviewed content
 * with a verified author and publication date. While empty, the blog is
 * left out of the navigation, the homepage and the sitemap.
 */
export const blogArticles: BlogArticle[] = [];

export function getPublishedArticles(): BlogArticle[] {
  return [...blogArticles].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getArticle(slug: string): BlogArticle | undefined {
  return blogArticles.find((article) => article.slug === slug);
}

export function getRelatedArticles(article: BlogArticle, limit = 3): BlogArticle[] {
  return getPublishedArticles()
    .filter((other) => other.slug !== article.slug && other.category === article.category)
    .slice(0, limit);
}

export function hasPublishedArticles(): boolean {
  return blogArticles.length > 0;
}
