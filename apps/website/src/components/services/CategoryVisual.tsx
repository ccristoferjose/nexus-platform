import Image from "next/image";
import { categoryPhotos } from "@/content/media";
import type { ServiceCategorySlug } from "@/content/types";

interface CategoryVisualProps {
  slug: ServiceCategorySlug;
  /** Short label shown on the photo, e.g. "01 · Contabilidad". */
  label?: string;
  /** `sizes` for the responsive image. */
  sizes: string;
  /** Zoom slightly when a parent with the `group` class is hovered. */
  zoomOnHover?: boolean;
}

/**
 * Photograph for a service category. Decorative: the category's information
 * lives in the text next to it. Fills its positioned parent.
 */
export function CategoryVisual({ slug, label, sizes, zoomOnHover = false }: CategoryVisualProps) {
  const photo = categoryPhotos[slug];
  return (
    <div className="absolute inset-0 bg-primary">
      <Image
        src={photo.src}
        alt=""
        fill
        sizes={sizes}
        style={{ objectPosition: photo.focus }}
        className={
          zoomOnHover
            ? "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            : "object-cover"
        }
      />
      {label ? (
        <p className="absolute top-4 left-4 rounded-full bg-surface px-3.5 py-1.5 font-heading text-sm font-semibold text-primary">
          {label}
        </p>
      ) : null}
    </div>
  );
}
