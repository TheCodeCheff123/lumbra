// Makes the favicon, Apple touch icon and share image in app/. Run with: npm run share
// Needs Google Chrome, and a connection for the headline font.
import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const app = join(import.meta.dirname, "../app");
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const svg = await readFile(join(app, "icon.svg"), "utf8");
const icon = (source, size) => sharp(Buffer.from(source), { density: 600 }).resize(size, size).png().toBuffer();

// iOS rounds the corners itself, so its icon is a full square.
await writeFile(join(app, "apple-icon.png"), await icon(svg.replace(' rx="12"', ""), 180));

// An .ico is a short directory followed by the images, which may be PNGs.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => icon(svg, s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
images.forEach((image, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(sizes[i], at);
  head.writeUInt8(sizes[i], at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(image.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += image.length;
});
await writeFile(join(app, "favicon.ico"), Buffer.concat([head, ...images]));

const temp = await mkdtemp(join(tmpdir(), "lumbra-share-"));
try {
  const shot = join(temp, "share.png");
  execFileSync(chrome, [
    "--headless=new", `--user-data-dir=${join(temp, "profile")}`, "--no-first-run", "--hide-scrollbars",
    "--window-size=1200,630", "--force-device-scale-factor=1", "--virtual-time-budget=8000",
    `--screenshot=${shot}`, pathToFileURL(join(import.meta.dirname, "share.html")).href,
  ], { stdio: "ignore", timeout: 60_000 });
  await sharp(shot).png({ compressionLevel: 9 }).toFile(join(app, "opengraph-image.png"));
} finally {
  await rm(temp, { recursive: true, force: true, maxRetries: 5 });
}
console.log("Wrote favicon.ico, apple-icon.png and opengraph-image.png to app/");
