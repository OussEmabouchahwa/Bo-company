/**
 * Single place for everything you may want to change without touching components.
 * Prices live in lib/pricing.ts. Texts live in content/{en,fr,es,ar}.ts.
 */
export const SITE = {
  name: "BO Studio",
  // Used for SEO, sitemap and sharing. Set NEXT_PUBLIC_SITE_URL for your own domain; on Vercel its address is found alone.
  url: process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://bo-studio.example"),
  email: "oussema.bouchahwa@ipsas.tn",
  whatsapp: "21653106229",
  whatsappDisplay: "+216 53 106 229",
  linkedin: "https://www.linkedin.com/in/bouchahwa-oussema-0216b3264/",
  github: "https://github.com/OussEmabouchahwa",
  portfolio: "https://oussemabouchahwa.vercel.app",
  // Instagram oussema.edits was disabled: add the new account here when it exists.
  instagram: "" as string,
};

/** True for the copy on GitHub Pages, which has no server: no admin, no /api/leads. */
export const STATIC = !!process.env.NEXT_PUBLIC_STATIC;
/** Folder of that copy ("/Bo-company"), empty elsewhere. Goes before a path to `public/` that next/image or the share texts do not write. */
export const BASE = STATIC ? new URL(SITE.url).pathname.replace(/\/$/, "") : "";
export const ICONS = { icon: `${BASE}/favicon.svg`, apple: `${BASE}/apple-touch-icon.png` };
/** Picture of the links shared on WhatsApp and the like. */
export const SHARE = { url: "/img/share.png", width: 1200, height: 630, alt: "BO Studio — Video, AI systems and websites" };

/**
 * Live demo links for the AI agents.
 * Leave "" until a demo is online: the button then opens WhatsApp ("I'd like to see the demo").
 */
export const DEMO_LINKS: Record<string, string> = {
  "doctor-assistant": `${BASE}/demo/cabinet.html`,
  "bakery-assistant": `${BASE}/demo/pasteleria.html`,
  "gmail-assistant": "",
};

export const LOCALES = ["en", "fr", "es", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_LABEL: Record<Locale, string> = { en: "EN", fr: "FR", es: "ES", ar: "AR" };
export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");
export const waLink = (text: string) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
