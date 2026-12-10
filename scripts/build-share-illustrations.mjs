// Share cards are rendered by Satori, which cannot read WebP. This makes small JPEG copies of the
// constellation illustrations for the card. Re-run after changing public/images/constellations.
import { readdirSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const source = "public/images/constellations";
const target = "data/share-illustrations";
mkdirSync(target, { recursive: true });
for (const file of readdirSync(source).filter(name => name.endsWith(".webp"))) {
  await sharp(join(source, file)).resize(640, 640).jpeg({ quality: 78, mozjpeg: true })
    .toFile(join(target, file.replace(/\.webp$/, ".jpg")));
}
console.log("done");
