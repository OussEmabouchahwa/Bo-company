import { notFound } from "next/navigation";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Agents from "@/components/Agents";
import Services from "@/components/Services";
import Work from "@/components/Work";
import Stats from "@/components/Stats";
import Pricing from "@/components/Pricing";
import Process from "@/components/Process";
import About from "@/components/About";
import Builder from "@/components/Builder";
import { isLocale } from "@/lib/site";
import { getDict } from "@/content";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const rtl = locale === "ar";
  return (
    <>
      <Hero locale={locale} t={d.hero} />
      <Marquee items={d.marquee} />
      <Agents locale={locale} t={d.agents} />
      <Services t={d.services} rtl={rtl} />
      <Work locale={locale} t={d.work} categories={d.categories} cases={d.cases} />
      <Stats items={d.stats} />
      <Pricing locale={locale} t={d.pricing} />
      <Process t={d.process} rtl={rtl} />
      <About t={d.about} rtl={rtl} />
      <Builder locale={locale} t={d.builder} pricing={d.pricing} />
    </>
  );
}
