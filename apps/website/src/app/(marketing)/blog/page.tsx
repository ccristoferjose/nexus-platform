import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section } from "@/components/layout/Section";
import { getPublishedArticles } from "@/content/blog";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";

const path = "/blog";
const articles = getPublishedArticles();

export const metadata: Metadata = buildMetadata({
  title: "Blog: contabilidad, finanzas y tributación en Guatemala",
  description:
    "Artículos educativos de NEXUS Contabilidad & Finanzas sobre contabilidad, finanzas y obligaciones tributarias para personas y empresas en Guatemala.",
  path,
  // Nothing to index until the first genuine article is published.
  noindex: articles.length === 0,
});

export default function BlogPage() {
  const categories = [...new Set(articles.map((article) => article.category))];

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Blog" }]}
        currentPath={path}
        title="Blog"
        lead="Contenido educativo sobre contabilidad, finanzas y obligaciones tributarias."
      />
      <Section>
        {articles.length === 0 ? (
          <div className="flex max-w-prose flex-col gap-4">
            <h2 className="text-heading">Próximamente</h2>
            <p>
              Estamos preparando nuestros primeros artículos. Mientras tanto, puede conocer
              nuestros <Link href="/servicios" className="link">servicios</Link> o{" "}
              <Link href="/contacto" className="link">solicitar una asesoría</Link>.
            </p>
          </div>
        ) : (
          <>
            {categories.length > 1 ? (
              <p className="mb-8 text-muted">Temas: {categories.join(" · ")}</p>
            ) : null}
            <ul className="grid gap-x-12 gap-y-10 md:grid-cols-2">
              {articles.map((article) => (
                <li key={article.slug} className="flex flex-col gap-2 border-t-2 border-primary pt-5">
                  <p className="eyebrow">{article.category}</p>
                  <h2 className="text-subheading">
                    <Link href={`/blog/${article.slug}`} className="hover:text-secondary">
                      {article.title}
                    </Link>
                  </h2>
                  <p className="text-muted">{article.excerpt}</p>
                  <p className="text-sm text-muted">
                    <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> ·{" "}
                    {article.author}
                  </p>
                </li>
              ))}
            </ul>
          </>
        )}
      </Section>
    </>
  );
}
