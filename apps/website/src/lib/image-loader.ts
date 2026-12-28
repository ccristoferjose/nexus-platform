import manifest from "./image-manifest.json";

interface LoaderInput {
  src: string;
  width: number;
}

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/+$/, "");
const images: Record<string, { name: string; widths: number[] } | undefined> = manifest.images;

/**
 * `next/image` loader for hosts without an image optimisation server.
 * Returns the smallest pre-generated WebP that covers the requested width
 * (see scripts/generate-images.mjs). Images that were not pre-generated are
 * served as they are.
 */
export default function imageLoader({ src, width }: LoaderInput): string {
  const image = images[src];
  if (!image) return `${basePath}${src}`;
  const chosen = image.widths.find((candidate) => candidate >= width) ?? image.widths.at(-1);
  return `${basePath}${manifest.directory}/${image.name}-${chosen}.webp`;
}
