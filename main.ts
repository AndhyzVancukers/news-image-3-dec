// News-image entry for 3 December 2026 (Node 22, standard library only).
//
// The entry is the PNG next to this file: a newspaper front page summing up
// the world news of Thursday 3 December 2026, drawn in code. This program
// checks the image against the gate's limits (a real PNG, at most 1 MiB and
// at most 1024 by 1024 pixels) and copies it to /output/entry.png, where the
// gate reads it. Copying byte for byte makes both grader runs identical.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const LIMIT_BYTES = 1024 * 1024;
const LIMIT_PX = 1024;

// A PNG always starts with these eight bytes.
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

function fail(message) {
  console.error(message);
  process.exit(1);
}

const imagePath = join(botDir, "entry.png");
let size;
try {
  size = statSync(imagePath).size;
} catch {
  fail(`entry.png not found beside main.ts (looked in ${botDir})`);
}
if (size > LIMIT_BYTES) {
  fail(`entry.png is ${size} bytes, over the 1 MiB cap`);
}

const head = readFileSync(imagePath).subarray(0, 33);
if (!PNG_SIGNATURE.every((byte, i) => head[i] === byte)) {
  fail("entry.png is not a PNG file (bad signature)");
}

// A PNG's IHDR chunk stores width and height as big-endian u32s at
// bytes 16-19 and 20-23.
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width > LIMIT_PX || height > LIMIT_PX) {
  fail(`entry.png is ${width}x${height} px, over the 1024x1024 cap`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(imagePath, join(outDir, "entry.png"));
console.log(`copied entry.png (${size} bytes, ${width}x${height} px) to ${outDir}/entry.png`);
