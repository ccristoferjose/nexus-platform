import Link from "next/link";
import {
  JsonLdScript,
  breadcrumbJsonLd,
  type BreadcrumbItem,
} from "@/lib/seo/structured-data";

interface BreadcrumbsProps {
  /** Trail after "Inicio". The last item is the current page. */
  items: BreadcrumbItem[];
  /** Path of the current page, for structured data. */
  currentPath: string;
}

export function Breadcrumbs({ items, currentPath }: BreadcrumbsProps) {
  const trail: BreadcrumbItem[] = [{ label: "Inicio", href: "/" }, ...items];
  return (
    <>
      <nav aria-label="Ruta de navegación">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
          {trail.map((item, index) => {
            const isLast = index === trail.length - 1;
            return (
              <li key={item.label} className="flex items-center gap-2">
                {item.href && !isLast ? (
                  <Link href={item.href} className="inline-flex min-h-6 items-center underline-offset-4 hover:text-secondary hover:underline">
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current={isLast ? "page" : undefined} className="font-medium text-text">
                    {item.label}
                  </span>
                )}
                {isLast ? null : <span aria-hidden="true">/</span>}
              </li>
            );
          })}
        </ol>
      </nav>
      <JsonLdScript data={breadcrumbJsonLd(trail, currentPath)} />
    </>
  );
}
