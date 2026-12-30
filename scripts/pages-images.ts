/** GitHub Pages cannot resize a picture: every size that next/image asks for is made here, after the build. */
import { glob, readFile } from "node:fs/promises";
import sharp from "sharp";

const { sizes } = JSON.parse(await readFile(".next/images-manifest.json", "utf8")).images as { sizes: number[] };
for await (const file of glob("out/{img,media}/**/*.{jpg,png,webp}")) {
  await Promise.all(sizes.map((width) => sharp(file).resize({ width, withoutEnlargement: true }).webp({ quality: 75 }).toFile(`${file}-${width}.webp`)));
}
