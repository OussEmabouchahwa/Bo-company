import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import Logo from "@/components/Logo";
import { FONTS } from "@/lib/fonts";
import { LOCALES, LOCALE_LABEL, SITE } from "@/lib/site";

export const metadata: Metadata = { metadataBase: new URL(SITE.url), title: "404 · BO Studio", icons: { icon: "/favicon.svg", apple: "/apple-touch-icon.png" } };

export default function NotFound() {
  return (
    <html className={FONTS} lang="en">
      <body>
        <main className="wrap flex min-h-screen flex-col justify-between py-10">
          <Link href="/en" className="flex w-fit items-center gap-3" aria-label="BO Studio">
            <Logo className="h-[22px] w-auto text-ink" />
            <span className="text-[0.78rem] font-bold tracking-[0.18em]">
              STUDIO<sup className="ms-0.5 text-lime">®</sup>
            </span>
          </Link>

          <div className="my-auto py-16">
            <p className="label text-lime">404</p>
            <h1 className="display mt-4 text-[clamp(2.8rem,9vw,8rem)]">Page not found.</h1>
            <p className="mt-6 max-w-md text-mute">The page you requested does not exist or has moved.</p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href="/en" className="btn btn-lime">
                Back to BO Studio <span className="arrow">↗</span>
              </Link>
              <div className="flex items-center gap-2">
                {LOCALES.map((l) => (
                  <Link key={l} href={`/${l}`} className="label rounded-full border border-ink/20 px-3.5 py-2 text-ink/70 transition-colors hover:border-lime hover:text-lime">
                    {LOCALE_LABEL[l]}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <p className="text-sm text-mute">© {new Date().getFullYear()} BO Studio.</p>
        </main>
      </body>
    </html>
  );
}
