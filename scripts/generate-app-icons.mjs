/**
 * Generates `src/app/apple-icon.png` (180×180) from the official Tello
 * wordmark, so larger icon surfaces use the same logo as the site header.
 *
 * The 16/32/48 browser favicon stays `src/app/icon.svg` + `favicon.ico`:
 * the horizontal wordmark is unreadable at tab sizes, so those keep the
 * compact T mark instead.
 *
 * Run with: npm run app-icons
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const outputPath = path.join(root, "src", "app", "apple-icon.png");

const size = 180;
const logoWidth = 164;
const background = "#fbfafa";
const accent = "#d01b60";

const logo = await sharp(path.join(root, "public", "images", "logo-tello.png"))
  .resize({ width: logoWidth })
  .png()
  .toBuffer();

const { height: logoHeight } = await sharp(logo).metadata();
const logoTop = Math.round((size - logoHeight) / 2 - 8);
const logoLeft = Math.round((size - logoWidth) / 2);
const accentTop = logoTop + logoHeight + 12;

const canvas = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="${background}"/>
  <rect x="${(size - 40) / 2}" y="${accentTop}" width="40" height="4" rx="2" fill="${accent}"/>
</svg>`);

await mkdir(path.dirname(outputPath), { recursive: true });

await sharp(canvas)
  .composite([{ input: logo, left: logoLeft, top: logoTop }])
  .removeAlpha()
  .png({ compressionLevel: 9 })
  .toFile(outputPath);

console.log(`Wrote ${path.relative(root, outputPath)}`);
