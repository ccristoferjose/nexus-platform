/** Site-wide technical configuration derived from the environment. */

const DEFAULT_SITE_URL = "https://nexuscf.gt";

function normalizeUrl(value: string | undefined): string {
  const url = value?.trim() || DEFAULT_SITE_URL;
  return url.replace(/\/+$/, "");
}

export const siteConfig = {
  url: normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL),
  locale: "es_GT",
  language: "es",
} as const;

/** Absolute URL for a site path such as `/servicios`. */
export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path === "/" ? "" : path}`;
}
