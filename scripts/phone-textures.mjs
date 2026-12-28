/**
 * Writes the half-size pictures that phones load (see src/lib/phone.ts), next to the full ones in a
 * `small` folder. Run `node scripts/phone-textures.mjs` after replacing any picture in the list.
 */
import { mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = path.join(import.meta.dirname, "..");
const maps = JSON.parse(await readFile(path.join(root, "src/lib/phoneMaps.json"), "utf8"));
let total = 0;
for (const map of maps) {
  const from = path.join(root, "public", map);
  const to = path.join(path.dirname(from), "small", path.basename(from));
  await mkdir(path.dirname(to), { recursive: true });
  const { width } = await sharp(from).metadata();
  await sharp(from).resize({ width: width / 2 }).webp({ quality: 84, effort: 6 }).toFile(to);
  total += (await stat(to)).size;
}
console.log(`${maps.length} pictures, ${Math.round(total / 1024)} kB`);
