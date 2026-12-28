/**
 * Pre-generates responsive WebP variants of the site's photographs.
 *
 * GitHub Pages has no image optimisation server, so `next/image` uses the
 * custom loader in src/lib/image-loader.ts, which picks one of these files.
 * Run after adding or replacing a source image and commit the results:
 *
 *   npm run images --workspace @nexus/website
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const publicDir = path.join(root, "public");
const outputDir = "/images/generated";
const WIDTHS = [384, 640, 768, 960, 1280];

const sources = [
  "/images/services/services_1.png",
  "/images/services/services_2.png",
  "/images/services/services_3.png",
  "/media/hero-poster.jpg",
];

await mkdir(path.join(publicDir, outputDir), { recursive: true });
const manifest = {};

for (const source of sources) {
  const input = path.join(publicDir, source);
  const { width: sourceWidth } = await sharp(input).metadata();
  const name = path.basename(source, path.extname(source));
  // Never upscale: keep the widths below the source, plus the source width itself.
  const widths = [...new Set([...WIDTHS.filter((w) => w < sourceWidth), Math.min(sourceWidth, WIDTHS.at(-1))])];
  manifest[source] = { name, widths };
  for (const width of widths) {
    const file = path.join(publicDir, outputDir, `${name}-${width}.webp`);
    await sharp(input).resize({ width }).webp({ quality: 72 }).toFile(file);
  }
  console.log(source, "->", widths.join(", "));
}

await writeFile(
  path.join(root, "src/lib/image-manifest.json"),
  `${JSON.stringify({ directory: outputDir, images: manifest }, null, 2)}\n`,
);
