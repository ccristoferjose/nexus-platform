import { assetPath } from "@/config/site";
import type { ServiceCategorySlug } from "./types";

export interface Photo {
  src: string;
  width: number;
  height: number;
  /** CSS object-position that keeps the subject in frame when cropped. */
  focus: string;
}

/**
 * Photography supplied by the firm. The photos are decorative (the text
 * next to them carries the information), so they are rendered with an
 * empty alternative text.
 */
export const categoryPhotos: Record<ServiceCategorySlug, Photo> = {
  contabilidad: { src: "/images/services/services_3.png", width: 768, height: 1376, focus: "50% 52%" },
  asesoria: { src: "/images/services/services_2.png", width: 768, height: 1376, focus: "50% 52%" },
  gestiones: { src: "/images/services/services_1.png", width: 768, height: 1376, focus: "50% 55%" },
};

/** Homepage hero: a short silent loop and the still shown before (or instead of) it. */
export const heroMedia = {
  poster: "/media/hero-poster.jpg",
  video: assetPath("/media/hero.mp4"),
};
