import { readdir } from "node:fs/promises";
import sharp from "sharp";

const files = await readdir("public");
const logo = files.find((f) => f.toLowerCase().endsWith(".png"));
console.log("found:", JSON.stringify(logo), "codepoints:", [...logo].map((c) => c.codePointAt(0)).join(","));

const meta = await sharp(`public/${logo}`).metadata();
console.log(JSON.stringify(meta, null, 2));

const { data, info } = await sharp(`public/${logo}`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
let r = 0, g = 0, b = 0, opaque = 0;
for (let i = 0; i < data.length; i += 4) {
  if (data[i + 3] > 200) {
    r += data[i]; g += data[i + 1]; b += data[i + 2]; opaque++;
  }
}
console.log("opaque", opaque, "of", info.width * info.height);
if (opaque) console.log("avg rgb", Math.round(r / opaque), Math.round(g / opaque), Math.round(b / opaque));