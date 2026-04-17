/**
 * Generates PNG samples with varied aspect ratios and pixel counts
 * for measuring how Claude prices image inputs in tokens.
 *
 * Image tokens on Anthropic are a function of dimensions, not of the
 * visual content, so these are just solid-color PNGs — each image gets
 * a unique tint so they're visually distinguishable.
 *
 * Run: tsx scripts/generate-images.ts
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const OUT = new URL("../samples/images", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

interface Spec {
  name: string;
  width: number;
  height: number;
  rgb: { r: number; g: number; b: number };
}

const specs: Spec[] = [
  { name: "sq_256",         width:  256, height:  256, rgb: { r:  70, g: 130, b: 180 } },
  { name: "sq_1024",        width: 1024, height: 1024, rgb: { r: 100, g: 149, b: 237 } },
  { name: "sq_2048",        width: 2048, height: 2048, rgb: { r:  30, g: 144, b: 255 } },
  { name: "land_16x9_720",  width: 1280, height:  720, rgb: { r: 220, g: 100, b: 100 } },
  { name: "land_16x9_1080", width: 1920, height: 1080, rgb: { r: 200, g:  80, b:  80 } },
  { name: "port_9x16_1080", width: 1080, height: 1920, rgb: { r:  60, g: 180, b:  75 } },
  { name: "ultrawide_21x9", width: 2100, height:  900, rgb: { r: 255, g: 165, b:   0 } },
  { name: "banner_4x1",     width: 2048, height:  512, rgb: { r: 128, g:   0, b: 128 } },
  { name: "tall_1x4",       width:  512, height: 2048, rgb: { r:   0, g: 128, b: 128 } },
  { name: "panorama_5x1",   width: 2500, height:  500, rgb: { r: 255, g:  20, b: 147 } },
];

async function main(): Promise<void> {
  for (const s of specs) {
    const file = `${s.name}_${s.width}x${s.height}.png`;
    const path = join(OUT, file);
    await sharp({
      create: { width: s.width, height: s.height, channels: 3, background: s.rgb },
    })
      .png({ compressionLevel: 6 })
      .toFile(path);
    const mp = (s.width * s.height) / 1_000_000;
    console.log(`  ${file}  (${mp.toFixed(2)} MP)`);
  }
  console.log(`\nWrote ${specs.length} PNGs to ${OUT}`);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});
