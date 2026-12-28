/** Site-wide technical configuration derived from the environment. */

const DEFAULT_SITE_URL = "https://nexuscf.gt";

function normalizeUrl(value: string | undefined): string {
  const url = value?.trim() || DEFAULT_SITE_URL;
  return url.replace(/\/+$/, "");
}

export const siteConfig = {
  /** Origin, without the base path. */
  url: normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL),
  /** "" at a domain root, "/<repo-name>" for a GitHub Pages project site. */
  basePath: (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/+$/, ""),
  /** Static hosting: no server, routes are emitted as `<route>/index.html`. */
  staticExport: process.env.NEXT_PUBLIC_STATIC_EXPORT === "true",
  locale: "es_GT",
  language: "es",
} as const;

/** Absolute URL for a site path such as `/servicios`. */
export function absoluteUrl(path = "/"): string {
  const root = `${siteConfig.url}${siteConfig.basePath}`;
  const trailingSlash = siteConfig.staticExport;
  if (path === "/") return trailingSlash || siteConfig.basePath ? `${root}/` : root;
  // Pages get a trailing slash in the static export; files and fragments do not.
  const isPage = !/[.#?]/.test(path) && !path.endsWith("/");
  return `${root}${path}${trailingSlash && isPage ? "/" : ""}`;
}

/** Path of a file in `public/`, for elements that do not add the base path themselves. */
export function assetPath(path: string): string {
  return `${siteConfig.basePath}${path}`;
}
