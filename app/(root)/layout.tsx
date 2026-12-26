import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { metadataBase: new URL(SITE.url), title: SITE.name };

export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ background: "#08090B" }}>{children}</body>
    </html>
  );
}
