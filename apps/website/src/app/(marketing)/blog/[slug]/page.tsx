import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@nexus/ui";
import { PageHeader } from "@/components/layout/PageHeader";
import { Section, SectionHeading } from "@/components/layout/Section";
import { CtaBand } from "@/components/sections/CtaBand";
import { ServiceLinkList } from "@/components/services/ServiceLinkList";
import { blogArticles, getArticle, getRelatedArticles } from "@/content/blog";
import { getServicesByIds } from "@/content/services";
import { formatDate } from "@/lib/format";
import { buildMetadata } from "@/lib/seo/metadata";
import { JsonLdScript, blogPostingJsonLd } from "@/lib/seo/structured-data";

type Props = PageProps<"/blog/[slug]">;

export const dynamicParams = false;

export function generateStaticParams() {
  const params = blogArticles.map((article) => ({ slug: article.slug }));
  // A static export needs at least one entry per dynamic route. While there
  // are no articles, this slug matches nothing and renders the 404 page.
  return params.length > 0 ? params : [{ slug: "sin-articulos" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return {};
  return buildMetadata({ ...article.seo, path: `/blog/${article.slug}`, type: "article" });
}

export default async function ArticlePage({ params }: Props) {
  const article = getArticle((await params).slug);
  if (!article) notFound();

  const path = `/blog/${article.slug}`;
  const relatedArticles = getRelatedArticles(article);
  const relatedServices = getServicesByIds(article.relatedServices);

  return (
    <>
      <JsonLdScript data={blogPostingJsonLd(article)} />
      <PageHeader
        breadcrumbs={[{ label: "Blog", href: "/blog" }, { label: article.title }]}
        currentPath={path}
        eyebrow={article.category}
        title={article.title}
        lead={article.excerpt}
      >
        <p className="text-sm text-muted">
          <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time> ·{" "}
          {article.author}
        </p>
      </PageHeader>

      <Container className="py-12 sm:py-16">
        <article className="flex max-w-prose flex-col gap-5">
          {article.body.map((block, index) => {
            if (block.type === "heading") {
              return (
                <h2 key={index} className="pt-4 text-heading">
                  {block.text}
                </h2>
              );
            }
            if (block.type === "list") {
              return (
                <ul key={index} className="flex list-disc flex-col gap-2 pl-5">
                  {block.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              );
            }
            return <p key={index}>{block.text}</p>;
          })}
        </article>
      </Container>

      {relatedServices.length > 0 ? (
        <Section tone="surface" labelledBy="servicios-relacionados">
          <SectionHeading id="servicios-relacionados" title="Servicios relacionados" />
          <div className="mt-8">
            <ServiceLinkList services={relatedServices} />
          </div>
        </Section>
      ) : null}

      {relatedArticles.length > 0 ? (
        <Section labelledBy="articulos-relacionados">
          <SectionHeading id="articulos-relacionados" title="Artículos relacionados" />
          <ul className="mt-8 flex flex-col gap-3">
            {relatedArticles.map((related) => (
              <li key={related.slug}>
                <Link href={`/blog/${related.slug}`} className="link">
                  {related.title}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <CtaBand />
    </>
  );
}
