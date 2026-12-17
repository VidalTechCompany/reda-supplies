/**
 * Optimizes large images in public/ for web delivery.
 * Run with: node scripts/optimize-images.mjs
 *
 * Uses sharp to create optimized WebP/AVIF versions at multiple widths.
 */
import { readdir, mkdir, writeFile, cp } from "node:fs/promises";
import sharp from "sharp";
import path from "node:path";

const PUBLIC_DIR = "public";
const OPTIMIZED_DIR = "public/optimized";

const TARGET_IMAGES = [
  { name: "agricultural-field.jpg", widths: [400, 800, 1200, 1600], quality: 75 },
  { name: "sunny-meadow-landscape.jpg", widths: [400, 800, 1200, 1600], quality: 75 },
  { name: "hero.jpeg", widths: [400, 800, 1200, 1600, 2000], quality: 80 },
  { name: "top-header.jpeg", widths: [400, 800, 1200, 1600], quality: 80 },
  { name: "agrovet.jpeg", widths: [400, 800, 1200], quality: 80 },
];

async function optimizeImage(inputPath, outputDir, baseName, widths, quality) {
  const image = sharp(inputPath);
  const metadata = await image.metadata();
  console.log(`Processing ${baseName}: ${metadata.width}x${metadata.height}, ${metadata.format}`);

  await mkdir(outputDir, { recursive: true });

  for (const width of widths) {
    if (width > (metadata.width ?? Infinity)) continue;

    for (const format of ["webp", "avif"]) {
      const outputName = `${baseName.replace(/\.[^.]+$/, "")}-${width}w.${format}`;
      const outputPath = path.join(outputDir, outputName);

      await image
        .clone()
        .resize(width, null, { fit: "inside", withoutEnlargement: true })
        [format]({ quality, effort: format === "avif" ? 4 : 6 })
        .toFile(outputPath);

      console.log(`  ✓ ${outputName} (${format}, ${width}w, q${quality})`);
    }
  }

  // Also create optimized original format at max width
  const maxWidth = Math.max(...widths.filter(w => w <= (metadata.width ?? Infinity)));
  const originalFormat = metadata.format === "jpeg" ? "jpeg" : metadata.format;
  const optimizedOriginal = `${baseName.replace(/\.[^.]+$/, "")}-optimized.${originalFormat}`;
  await image
    .clone()
    .resize(maxWidth, null, { fit: "inside", withoutEnlargement: true })
    [originalFormat]({ quality, mozjpeg: originalFormat === "jpeg" })
    .toFile(path.join(outputDir, optimizedOriginal));
  console.log(`  ✓ ${optimizedOriginal} (${originalFormat}, ${maxWidth}w, q${quality})`);
}

async function main() {
  await mkdir(OPTIMIZED_DIR, { recursive: true });

  for (const { name, widths, quality } of TARGET_IMAGES) {
    const inputPath = path.join(PUBLIC_DIR, name);
    try {
      await optimizeImage(inputPath, OPTIMIZED_DIR, name, widths, quality);
    } catch (error) {
      console.error(`Failed to process ${name}:`, error.message);
    }
  }

  // Copy small assets as-is
  const smallAssets = ["reda logo.png", "og-image.png", "favicon.ico"];
  for (const asset of smallAssets) {
    try {
      await cp(path.join(PUBLIC_DIR, asset), path.join(OPTIMIZED_DIR, asset));
      console.log(`  ✓ Copied ${asset} (no optimization needed)`);
    } catch {
      // Ignore missing files
    }
  }

  console.log("\nOptimization complete! Optimized images in public/optimized/");
}

main();