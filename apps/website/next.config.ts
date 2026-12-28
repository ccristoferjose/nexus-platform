import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Deployment target.
 *
 * - Default: a Node server (AWS Amplify, `next start`) with the lead API and
 *   the security headers below.
 * - `NEXT_PUBLIC_STATIC_EXPORT=true`: plain files in `out/` for static hosts
 *   such as GitHub Pages. No server means no API and no response headers.
 *
 * `NEXT_PUBLIC_BASE_PATH` is empty at a domain root and "/<repo-name>" for a
 * GitHub Pages project site.
 */
const staticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/+$/, "");

/**
 * Content Security Policy.
 *
 * Pages are statically rendered, so per-request nonces are not available;
 * `'unsafe-inline'` is required for the framework's inline bootstrap scripts.
 * See docs/decisions/0004-security-headers.md for the trade-off.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://www.googletagmanager.com https://*.google-analytics.com",
  "font-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""} https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com`,
  "frame-src https://www.googletagmanager.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  transpilePackages: ["@nexus/ui"],
  poweredByHeader: false,
  reactStrictMode: true,
  basePath: basePath || undefined,
  images: {
    // Pre-generated files chosen by a loader: works with and without a server.
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [640, 768, 960, 1280],
    imageSizes: [384],
  },
  ...(staticExport
    ? {
        output: "export" as const,
        trailingSlash: true,
        // Server-only route files (`route.server.ts`) are left out of the export.
        pageExtensions: ["tsx", "ts"],
      }
    : {
        pageExtensions: ["server.ts", "tsx", "ts"],
        async headers() {
          return [{ source: "/:path*", headers: securityHeaders }];
        },
      }),
};

export default nextConfig;
