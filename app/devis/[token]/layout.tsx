import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/cairo";
import "../../globals.css";
import { getDict } from "@/content";
import { getSharedQuote } from "@/lib/admin/quotes";
import { SITE, dirOf } from "@/lib/site";

type Props = { params: Promise<{ token: string }> };

/** The page of a client: private by its address, so search engines are kept out. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quote = await getSharedQuote((await params).token);
  const t = getDict(quote?.locale ?? "fr").quote;
  return { metadataBase: new URL(SITE.url), title: quote ? `${t.title} ${quote.number} · BO Studio` : "BO Studio", description: quote?.title, robots: { index: false, follow: false }, referrer: "no-referrer", icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" } };
}
export const viewport: Viewport = { themeColor: "#08090B", colorScheme: "dark" };

export default async function QuoteLayout({ children, params }: Props & { children: React.ReactNode }) {
  const locale = (await getSharedQuote((await params).token))?.locale ?? "fr";
  return (
    <html lang={locale} dir={dirOf(locale)} data-locale={locale}>
      <body className="bg-transparent">
        <div className="spot" data-scene="devis" aria-hidden />
        {children}
      </body>
    </html>
  );
}
