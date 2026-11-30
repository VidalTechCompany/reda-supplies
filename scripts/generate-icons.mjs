/**
 * Generates all REDA SUPPLIES PWA icon assets from the official logo.
 * Run with: node scripts/generate-icons.mjs
 *
 * Outputs (all derived from public/red logo.png):
 *   public/icons/icon-192.png
 *   public/icons/icon-512.png
 *   public/icons/maskable-192.png
 *   public/icons/maskable-512.png
 *   public/icons/apple-touch-icon.png
 *   public/icons/favicon-16.png
 *   public/icons/favicon-32.png
 *   public/favicon.ico
 *   public/og-image.png
 */
import { readdir, mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const BRAND = {
  background: "#F5F8F2",
  primary: "#193B18",
  accent: "#83C629",
};

const files = await readdir("public");
const logo = files.find((f) => f.toLowerCase().endsWith(".png") && f.toLowerCase().includes("logo"));
if (!logo) throw new Error("Official REDA logo PNG not found in /public");

await mkdir("public/icons", { recursive: true });

async function renderIcon(size, { scale = 0.72, background = BRAND.background, filename }) {
  const inner = Math.round(size * scale);
  const logoBuffer = await sharp(`public/${logo}`)
    .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp({
    create: { width: size, height: size, channels: 4, background },
  })
    .composite([{ input: logoBuffer, gravity: "centre" }])
    .png({ compressionLevel: 9 })
    .toFile(filename);
}

await renderIcon(192, { filename: "public/icons/icon-192.png" });
await renderIcon(512, { filename: "public/icons/icon-512.png" });
await renderIcon(180, { scale: 0.8, filename: "public/icons/apple-touch-icon.png" });
await renderIcon(32, { scale: 0.85, filename: "public/icons/favicon-32.png" });
await renderIcon(16, { scale: 0.9, filename: "public/icons/favicon-16.png" });

// Maskable icons keep the artwork inside the 80% safe zone.
await renderIcon(192, { scale: 0.6, filename: "public/icons/maskable-192.png" });
await renderIcon(512, { scale: 0.6, filename: "public/icons/maskable-512.png" });

// ICO container wrapping the 32x32 PNG payload (PNG-in-ICO is supported by all modern browsers).
const png32 = await sharp("public/icons/favicon-32.png").toBuffer();
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
const entry = Buffer.alloc(16);
entry.writeUInt8(32, 0);
entry.writeUInt8(32, 1);
entry[2] = 0;
entry[3] = 0;
entry.writeUInt16LE(1, 4);
entry.writeUInt16LE(32, 6);
entry.writeUInt32LE(png32.length, 8);
entry.writeUInt32LE(22, 12);
await writeFile("public/favicon.ico", Buffer.concat([header, entry, png32]));

// Open Graph / social card (1200x630) referenced by metadata.
const ogLogo = await sharp(`public/${logo}`)
  .resize(560, 374, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .toBuffer();
await sharp({
  create: { width: 1200, height: 630, channels: 4, background: BRAND.background },
})
  .composite([
    { input: ogLogo, left: Math.round((1200 - 560) / 2), top: 96 },
  ])
  .composite([
    {
      input: Buffer.from(
        `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
           <rect x="0" y="470" width="1200" height="6" fill="${BRAND.primary}"/>
           <rect x="0" y="476" width="1200" height="3" fill="${BRAND.accent}"/>
           <text x="600" y="560" font-family="Georgia, serif" font-size="34" font-weight="700"
             text-anchor="middle" fill="${BRAND.primary}">Growing Better Farms. Building a Greener Future.</text>
         </svg>`,
      ),
      left: 0,
      top: 0,
    },
  ])
  .png({ compressionLevel: 9 })
  .toFile("public/og-image.png");

console.log("Generated PWA icons, favicon.ico and og-image.png from", logo);