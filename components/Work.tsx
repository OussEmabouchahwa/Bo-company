import Image from "next/image";
import AutoVideo from "./AutoVideo";
import MediaFrame from "./MediaFrame";
import TLink from "./TLink";
import Split from "./Split";
import { ALSO_BUILT, CASES, POSTERS } from "@/lib/cases";
import type { Locale } from "@/lib/site";
import type { Dict } from "@/content";

export default function Work({ locale, t, categories, cases }: { locale: Locale; t: Dict["work"]; categories: Dict["categories"]; cases: Dict["cases"] }) {
  const rtl = locale === "ar";
  return (
    <section id="work" className="scroll-mt-10 py-[clamp(70px,10vw,160px)]" aria-labelledby="work-title">
      <div className="wrap mb-14 grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
        <h2 id="work-title" className="display text-[min(8.2vw,3.4rem)] md:text-[min(4.9vw,5.4rem)]">
          <Split text={t.title} rtl={rtl} />
        </h2>
        <p className="max-w-md text-mute" data-reveal>
          {t.intro}
        </p>
      </div>

      <div className="wrap">
        <ol className="flex flex-col gap-6 md:gap-0">
          {/* the AI agents have their own section above */}
          {CASES.filter((c) => c.category !== "ai").map((c, i) => {
            const txt = cases[c.slug];
            const isVideo = c.category === "video";
            const live = c.links.some((l) => l.key === "live");
            return (
              <li key={c.slug} className="md:top-[84px] md:[@media(min-height:700px)]:sticky" style={{ zIndex: i + 1 }}>
                <TLink href={`/${locale}/work/${c.slug}`} data-cursor="view" className="group relative mb-6 block overflow-hidden rounded-3xl bg-panel shadow-[0_-24px_60px_rgba(8,9,11,0.75)] ring-1 ring-ink/10 md:mb-8 md:min-h-[72vh]">
                  <div className="grid h-full grid-cols-1 md:min-h-[72vh] md:grid-cols-[1fr_1.15fr]">
                    <div className="order-2 flex flex-col justify-between gap-10 p-6 md:order-1 md:p-10 lg:p-14">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="label rounded-full bg-lime px-3.5 py-2 text-bg">{categories[c.category]}</span>
                        {live && <span className="label flex items-center gap-2 rounded-full border border-ink/25 px-3.5 py-2"><span className="pulse inline-block h-2 w-2 rounded-full bg-lime" aria-hidden />{t.liveTag}</span>}
                        <span className="label ms-auto text-mute">{c.year}</span>
                      </div>
                      <div>
                        <h3 className="display text-[min(7.2vw,3.4rem)] md:text-[3.4vw] xl:text-[min(4.4vw,4.6rem)] !leading-[0.98]">{txt.title}</h3>
                        <p className="mt-5 max-w-md text-ink/80">{txt.summary}</p>
                        <p className="label mt-6 text-mute">{c.stack.join(" · ")}</p>
                      </div>
                      <span className="btn btn-lime self-start">
                        {t.view} <span className="arrow">↗</span>
                      </span>
                    </div>
                    <div className="relative order-1 aspect-[4/3] overflow-hidden md:order-2 md:aspect-auto">
                      {isVideo ? (
                        <MediaFrame kind="reel" src={c.loop!} poster={c.poster} className="absolute inset-0 transition-transform duration-[1.4s] ease-out group-hover:scale-[1.03]" />
                      ) : c.loop ? (
                        <AutoVideo src={c.loop} poster={c.poster} className="absolute inset-0 transition-transform duration-[1.4s] ease-out group-hover:scale-[1.04]" />
                      ) : (
                        <MediaFrame kind="shot" src={c.cover.src} className="absolute inset-0 transition-transform duration-[1.4s] ease-out group-hover:scale-[1.03]" sizes="(max-width:768px) 100vw, 55vw" />
                      )}
                    </div>
                  </div>
                </TLink>
              </li>
            );
          })}
        </ol>
      </div>

      {/* posters */}
      <div className="mt-[clamp(60px,9vw,140px)]">
        <div className="wrap mb-8 flex flex-wrap items-end justify-between gap-4">
          <h3 className="display text-[clamp(1.8rem,4vw,3.6rem)]">{t.postersTitle}</h3>
          <p className="max-w-sm text-mute">{t.postersIntro}</p>
        </div>
        <div className="overflow-hidden">
          <div className="marquee gap-4" style={{ ["--dur" as string]: "60s" }}>
            {[0, 1].map((k) => (
              <ul key={k} className="flex shrink-0 gap-4 pe-4" aria-hidden={k === 1}>
                {POSTERS.map((p, i) => (
                  <li key={i} className="relative h-[clamp(300px,38vw,520px)] w-[clamp(240px,30vw,415px)] shrink-0 overflow-hidden rounded-2xl bg-panel">
                    <Image src={p} alt="" fill loading="eager" sizes="(max-width:768px) 65vw, 30vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>

      {/* also built */}
      <div className="wrap mt-[clamp(60px,9vw,140px)]">
        <h3 className="display mb-8 text-[clamp(1.8rem,4vw,3.6rem)]">{t.also}</h3>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {ALSO_BUILT.map((a, i) => {
            const x = t.alsoItems[a.id];
            return (
              <li key={a.id} data-reveal style={{ ["--d" as string]: `${i * 70}ms` }}>
                <a href={a.href} target="_blank" rel="noopener noreferrer" className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-panel ring-1 ring-ink/10">
                    <Image src={a.img} alt="" fill sizes="(max-width:768px) 100vw, 20vw" className="object-cover object-top transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <p className="mt-4 flex items-center justify-between font-semibold">
                    {x.name}
                    <span className="arrow text-lime">↗</span>
                  </p>
                  <p className="mt-1 text-sm text-mute">{x.d}</p>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
