import type { Metadata, Viewport } from "next";
import "@fontsource-variable/cairo";
import "../globals.css";
import { FONTS } from "@/lib/fonts";
import { SITE } from "@/lib/site";

/** The admin has its own document: no smooth scroll, cursor or page curtain, it is a tool opened many times a day. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Régie · BO Studio", template: "%s · Régie BO Studio" },
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#08090B", colorScheme: "dark", viewportFit: "cover" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={FONTS} lang="fr">
      <body className="bg-transparent text-[15px]">{children}</body>
    </html>
  );
}
