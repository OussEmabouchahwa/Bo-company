import HeroCanvas from "./HeroCanvas";
import Split from "./Split";
import Magnetic from "./Magnetic";
import TLink from "./TLink";
import type { Dict } from "@/content";
import type { Locale } from "@/lib/site";

export default function Hero({ locale, t }: { locale: Locale; t: Dict["hero"] }) {
  const rtl = locale === "ar";
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-between overflow-hidden pb-8 pt-[88px]" aria-labelledby="hero-title">
      <HeroCanvas />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_45%,transparent_0%,rgba(8,9,11,0.55)_100%)]" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-64 bg-gradient-to-t from-bg/85 via-bg/40 to-transparent" aria-hidden />

      <div className="wrap relative z-10 flex items-center justify-between gap-4 pt-4" data-reveal>
        <p className="label flex items-center gap-3">
          <span className="pulse inline-block h-2.5 w-2.5 rounded-full bg-lime" aria-hidden />
          {t.available}
        </p>
        <p className="label hidden text-mute md:block">{t.from}</p>
      </div>

      <div className="wrap relative z-10 pt-8">
        <h1 id="hero-title" className="display hero-title select-none" style={{ fontSize: "var(--hero-size)" }}>
          <span className="block">
            <Split text={t.line1} rtl={rtl} />
          </span>
          <span className="block chrome-text">
            <Split text={t.line2} rtl={rtl} base={120} />
          </span>
          <span className="block">
            <Split text={t.line3.replace(/\.$/, "")} rtl={rtl} base={240} />
            <span className="text-lime">.</span>
          </span>
        </h1>
      </div>

      <div className="wrap relative z-10 mt-10 grid items-end gap-8 md:grid-cols-[1.2fr_1fr]">
        <div data-reveal style={{ ["--d" as string]: "500ms" }}>
          <p className="max-w-[34rem] text-[clamp(1.1rem,1.7vw,1.5rem)] font-medium leading-snug">{t.sub}</p>
          <p className="label mt-4 text-mute">{t.disciplines}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 md:justify-end" data-reveal style={{ ["--d" as string]: "650ms" }}>
          <Magnetic>
            <TLink href="#contact" className="btn btn-lime">
              {t.cta} <span className="arrow">↗</span>
            </TLink>
          </Magnetic>
          <Magnetic>
            <TLink href="#work" className="btn btn-ghost">
              {t.cta2} <span className="arrow">↘</span>
            </TLink>
          </Magnetic>
        </div>
      </div>

      <div className="wrap relative z-10 mt-8 flex items-center gap-3" aria-hidden>
        <span className="label text-mute">{t.scroll}</span>
        <span className="h-px w-16 origin-start animate-pulse bg-mute" />
        <span className="label text-lime">↓</span>
      </div>
    </section>
  );
}
