// Icons and og-image.png are already committed. To regenerate: npm i -D sharp && node scripts/generate-icons.mjs
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const outDir = path.join(root, "public", "icons");
await mkdir(outDir, { recursive: true });

const cubeMark = (stroke = "#2dd4bf") => `
  <path d="M256 118L396 198V358L256 438L116 358V198L256 118Z" fill="none" stroke="${stroke}" stroke-width="22" stroke-linejoin="round"/>
  <path d="M116 198L256 278L396 198M256 278V438" fill="none" stroke="${stroke}" stroke-width="22" stroke-linejoin="round"/>
  <path d="M158 352H354M186 388H326" stroke="#fbbf24" stroke-width="18" stroke-linecap="round"/>
`;

const baseSvg = (maskable = false) => `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="${maskable ? 0 : 112}" fill="#101317"/>
  ${maskable ? `<g transform="translate(51.2,51.2) scale(0.8) translate(0,0)"><g transform="translate(-25.6,-25.6) scale(1.0)">${""}</g></g>` : ""}
  ${maskable ? `<g transform="translate(128,128) scale(0.5)">${cubeMark()}</g>` : `<circle cx="256" cy="256" r="216" fill="#171c22" stroke="#2c3641" stroke-width="6"/>${cubeMark()}`}
</svg>`;

await sharp(Buffer.from(baseSvg(false))).resize(192, 192).png().toFile(path.join(outDir, "icon-192.png"));
await sharp(Buffer.from(baseSvg(false))).resize(512, 512).png().toFile(path.join(outDir, "icon-512.png"));
await sharp(Buffer.from(baseSvg(true))).resize(512, 512).png().toFile(path.join(outDir, "icon-maskable-512.png"));
await sharp(Buffer.from(baseSvg(false))).resize(180, 180).png().toFile(path.join(outDir, "apple-touch-icon.png"));
await sharp(Buffer.from(baseSvg(false))).resize(32, 32).png().toFile(path.join(outDir, "favicon-32.png"));

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#101317"/>
  <circle cx="1020" cy="120" r="320" fill="#2dd4bf" opacity="0.06"/>
  <circle cx="120" cy="580" r="260" fill="#fbbf24" opacity="0.05"/>
  <g transform="translate(86,205) scale(0.43)">
    <rect width="512" height="512" rx="112" fill="#171c22" stroke="#2c3641" stroke-width="8"/>
    ${cubeMark()}
  </g>
  <text x="340" y="265" font-family="Segoe UI, Arial, sans-serif" font-size="76" font-weight="800" fill="#f3f6f9">My 3D Prints</text>
  <text x="342" y="338" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#2dd4bf">Your patient 3D printing instructor</text>
  <text x="342" y="398" font-family="Segoe UI, Arial, sans-serif" font-size="26" fill="#a7b6c4">One picture. One simple step at a time.</text>
  <text x="342" y="452" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#a7b6c4">Polaroid PlaySmart &amp; ModelSmart 250S · £0 · Local &amp; private</text>
</svg>`;

await sharp(Buffer.from(ogSvg)).png().toFile(path.join(root, "public", "og-image.png"));
console.log("Generated PWA icons and og-image.png");

// Tauri v2 desktop launcher icons (committed so `cargo tauri build` needs no sharp).
const tauriIconsDir = path.join(root, "desktop-launcher", "src-tauri", "icons");
await mkdir(tauriIconsDir, { recursive: true });
const svgBuffer = Buffer.from(baseSvg(false));

await sharp(svgBuffer).resize(32, 32).png().toFile(path.join(tauriIconsDir, "32x32.png"));
await sharp(svgBuffer).resize(128, 128).png().toFile(path.join(tauriIconsDir, "128x128.png"));
await sharp(svgBuffer).resize(256, 256).png().toFile(path.join(tauriIconsDir, "128x128@2x.png"));
await sharp(svgBuffer).resize(512, 512).png().toFile(path.join(tauriIconsDir, "icon.png"));
await sharp(svgBuffer).resize(310, 310).png().toFile(path.join(tauriIconsDir, "Square150x150Logo.png"));
await sharp(svgBuffer).resize(44, 44).png().toFile(path.join(tauriIconsDir, "Square44x44Logo.png"));

// PNG-compressed multi-size Windows .ico (supported since Windows Vista).
const icoSizes = [16, 24, 32, 48, 64, 128, 256];
const pngEntries = await Promise.all(
  icoSizes.map((size) => sharp(svgBuffer).resize(size, size).png().toBuffer()),
);
const headerSize = 6 + 16 * icoSizes.length;
const icoHeader = Buffer.alloc(headerSize);
icoHeader.writeUInt16LE(0, 0); // reserved
icoHeader.writeUInt16LE(1, 2); // icon type
icoHeader.writeUInt16LE(icoSizes.length, 4);
let offset = headerSize;
icoSizes.forEach((size, i) => {
  const entryOffset = 6 + i * 16;
  const png = pngEntries[i];
  icoHeader.writeUInt8(size === 256 ? 0 : size, entryOffset); // width
  icoHeader.writeUInt8(size === 256 ? 0 : size, entryOffset + 1); // height
  icoHeader.writeUInt8(0, entryOffset + 2); // palette
  icoHeader.writeUInt8(0, entryOffset + 3); // reserved
  icoHeader.writeUInt16LE(1, entryOffset + 4); // colour planes
  icoHeader.writeUInt16LE(32, entryOffset + 6); // bits per pixel
  icoHeader.writeUInt32LE(png.length, entryOffset + 8);
  icoHeader.writeUInt32LE(offset, entryOffset + 12);
  offset += png.length;
});
const { writeFile } = await import("node:fs/promises");
await writeFile(path.join(tauriIconsDir, "icon.ico"), Buffer.concat([icoHeader, ...pngEntries]));
console.log("Generated Tauri desktop icons in desktop-launcher/src-tauri/icons/");
