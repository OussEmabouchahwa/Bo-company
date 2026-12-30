import type { Metadata } from "next";
import { getDict } from "@/content";
import { DEFAULT_LOCALE, ICONS, SHARE, SITE } from "@/lib/site";

// seen by WhatsApp and the like on GitHub Pages only: a server redirects before they read it
const { title, description } = getDict(DEFAULT_LOCALE).meta;
export const metadata: Metadata = { metadataBase: new URL(SITE.url), title, description, alternates: { canonical: `/${DEFAULT_LOCALE}` }, openGraph: { title, description, images: [SHARE] }, icons: ICONS };

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: "#08090B" }}>{children}</body>
    </html>
  );
}
