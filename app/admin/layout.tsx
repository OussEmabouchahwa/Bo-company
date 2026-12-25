import type { Metadata, Viewport } from "next";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/cairo";
import "../globals.css";

/** The admin has its own document: no smooth scroll, cursor or page curtain, it is a tool opened many times a day. */
export const metadata: Metadata = {
  title: { default: "Régie · BO Studio", template: "%s · Régie BO Studio" },
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#08090B", colorScheme: "dark", viewportFit: "cover" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="bg-transparent text-[15px]">{children}</body>
    </html>
  );
}
