import type { MetadataRoute } from "next";
import { CASES } from "@/lib/cases";
import { LOCALES, SITE } from "@/lib/site";

export const dynamic = "force-static"; // the copy on GitHub Pages asks for it

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/dashboard", ...CASES.map((c) => `/work/${c.slug}`)];
  return LOCALES.flatMap((l) => pages.map((p) => ({ url: `${SITE.url}/${l}${p}`, alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${SITE.url}/${x}${p}`])) } })));
}
