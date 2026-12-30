import { BASE } from "./site";

/** Address of a picture on GitHub Pages: scripts/pages-images.ts makes one file per width. */
export default function pagesImage({ src, width }: { src: string; width: number }) {
  return `${BASE}${src}-${width}.webp`;
}
