import Link from "next/link";
import { StickyStage } from "@/components/motion/StickyStage";
import { CategoryVisual } from "@/components/services/CategoryVisual";
import {
  categoryPath,
  getServicesByCategory,
  serviceCategories,
  servicePath,
} from "@/content/services";

/**
 * Homepage service discovery: the three categories with every service.
 * Desktop: a sticky visual follows the category being read.
 * Mobile and tablet: each category carries its own visual, in normal flow.
 */
export function ServiceShowcase() {
  const categories = serviceCategories.map((category, index) => {
    const services = getServicesByCategory(category.slug);
    const number = String(index + 1).padStart(2, "0");
    return {
      category,
      services,
      id: `servicios-${category.slug}`,
      visual: (
        <CategoryVisual
          slug={category.slug}
          label={`${number} · ${category.name}`}
          sizes="(min-width: 64rem) 36rem, 1px"
        />
      ),
      // In the stacked layout the heading sits directly under the photo.
      inlineVisual: (
        <CategoryVisual
          slug={category.slug}
          label={`${number} · ${services.length} servicios`}
          sizes="(min-width: 64rem) 1px, 100vw"
        />
      ),
    };
  });

  return (
    <StickyStage
      indexLabel="Categorías de servicio"
      items={categories.map(({ id, category, visual }) => ({ id, label: category.name, visual }))}
    >
      {categories.map(({ category, services, id, inlineVisual }) => (
        <article
          key={category.slug}
          id={id}
          data-stage-item
          aria-labelledby={`${id}-titulo`}
          className="flex flex-col justify-center gap-6 border-t border-border py-12 first:border-t-0 first:pt-0 lg:min-h-[68svh] lg:py-16 lg:first:pt-16"
        >
          <div aria-hidden="true" className="relative aspect-[4/3] overflow-clip rounded-xl sm:aspect-[16/9] lg:hidden">
            {inlineVisual}
          </div>
          <div className="flex flex-col gap-3">
            <h3 id={`${id}-titulo`} className="text-heading">
              {category.name}
            </h3>
            <p className="max-w-prose text-lead text-muted">{category.summary}</p>
          </div>
          <ul className="grid gap-3">
            {services.map((service) => (
              <li key={service.id}>
                <Link
                  href={servicePath(service)}
                  className="group flex items-center gap-5 rounded-lg border border-border bg-surface p-5 transition-[border-color,box-shadow] duration-200 hover:border-secondary hover:shadow-card"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="font-heading text-[1.0625rem] font-semibold text-primary">
                      {service.shortName}
                    </span>
                    <span className="text-muted">{service.summary}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-border text-secondary transition-colors duration-200 group-hover:border-secondary group-hover:bg-secondary group-hover:text-on-dark"
                  >
                    <span className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href={categoryPath(category.slug)}
            className="inline-flex min-h-11 items-center self-start font-heading font-semibold text-primary underline-offset-4 hover:text-secondary hover:underline"
          >
            Ver {category.name.toLowerCase()}
            <span aria-hidden="true">&nbsp;→</span>
          </Link>
        </article>
      ))}
    </StickyStage>
  );
}
