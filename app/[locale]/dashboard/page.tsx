import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Dashboard from "@/components/Dashboard";
import Split from "@/components/Split";
import { getDict } from "@/content";
import { LOCALES, SHARE, isLocale } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale).dashboard;
  return {
    title: t.metaTitle,
    description: t.metaDesc,
    alternates: { canonical: `/${locale}/dashboard`, languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}/dashboard`])) },
    openGraph: { title: t.metaTitle, description: t.metaDesc, images: [SHARE] },
  };
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDict(locale).dashboard;
  return (
    <>
      <header className="wrap pb-12 pt-[clamp(110px,12vw,170px)]">
        <h1 className="display text-[clamp(2.2rem,5.6vw,5.4rem)]">
          <Split text={t.title} rtl={locale === "ar"} />
        </h1>
        <p className="mt-6 max-w-2xl text-[1.1rem] text-ink/85" data-reveal>
          {t.intro}
        </p>
      </header>
      <Dashboard locale={locale} t={t} />
    </>
  );
}
