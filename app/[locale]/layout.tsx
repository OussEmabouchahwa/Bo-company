import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/cairo";
import "../globals.css";
import Providers from "@/components/Providers";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import { LOCALES, SITE, dirOf, isLocale, type Locale } from "@/lib/site";
import { getDict } from "@/content";

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#08090B", colorScheme: "dark" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return {
    metadataBase: new URL(SITE.url),
    title: { default: d.meta.title, template: `%s · ${SITE.name}` },
    description: d.meta.description,
    alternates: { canonical: `/${locale}`, languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
    openGraph: { title: d.meta.title, description: d.meta.description, siteName: SITE.name, type: "website", locale },
    twitter: { card: "summary_large_image", title: d.meta.title, description: d.meta.description },
    icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const d = getDict(locale);
  const ld = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: SITE.name,
    description: d.meta.description,
    email: SITE.email,
    telephone: SITE.whatsappDisplay,
    address: { "@type": "PostalAddress", addressLocality: "Sfax", addressCountry: "TN" },
    url: `${SITE.url}/${locale}`,
    sameAs: [SITE.linkedin, SITE.github],
  };
  return (
    <html lang={locale} dir={dirOf(locale)} data-locale={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      </head>
      <body>
        <Providers brand="BO®">
          <div id="top" />
          <Nav locale={locale} t={d.nav} langLabel={d.lang.label} />
          <main id="main">{children}</main>
          <Footer locale={locale} t={d.footer} nav={d.nav} dashboard={d.dashboard.metaTitle} />
          <Cursor viewLabel={d.work.view.split(" ")[0]} />
        </Providers>
      </body>
    </html>
  );
}
