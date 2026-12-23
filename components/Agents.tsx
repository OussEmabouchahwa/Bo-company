import AutoVideo from "./AutoVideo";
import TLink from "./TLink";
import Split from "./Split";
import Magnetic from "./Magnetic";
import { CASES } from "@/lib/cases";
import { DEMO_LINKS, waLink, type Locale } from "@/lib/site";
import type { Dict } from "@/content";

export default function Agents({ locale, t }: { locale: Locale; t: Dict["agents"] }) {
  const rtl = locale === "ar";
  return (
    <section id="agents" className="relative scroll-mt-10 bg-panel py-[clamp(70px,10vw,160px)]" aria-labelledby="agents-title">
      <div className="wrap">
        <div className="mb-14 grid gap-6 md:grid-cols-[1.5fr_1fr] md:items-end">
          <h2 id="agents-title" className="display text-[clamp(2.2rem,5vw,4.8rem)]">
            <Split text={t.title} rtl={rtl} />
          </h2>
          <p className="max-w-md text-mute" data-reveal>
            {t.intro}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {t.cards.map((c, i) => {
            const meta = CASES.find((x) => x.slug === c.id)!;
            const live = DEMO_LINKS[c.id];
            const href = live || waLink(t.askMsg + c.title);
            return (
              <article key={c.id} className="group flex flex-col overflow-hidden rounded-3xl bg-bg ring-1 ring-ink/10" data-reveal style={{ ["--d" as string]: `${i * 120}ms` }}>
                <div className="relative aspect-video bg-black">
                  <AutoVideo src={meta.loop!} poster={meta.poster} className="h-full w-full" />
                  <span className="label absolute start-4 top-4 flex items-center gap-2 rounded-full bg-bg/80 px-3 py-2 backdrop-blur">
                    <span className="pulse inline-block h-2 w-2 rounded-full bg-lime" aria-hidden />
                    {c.badge}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-6 p-6 md:p-8">
                  <div>
                    <h3 className="display text-[clamp(1.3rem,1.7vw,1.75rem)] !leading-[1.1]">{c.title}</h3>
                    <p className="mt-4 text-ink/80">{c.desc}</p>
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {c.points.map((p) => (
                      <li key={p} className="label rounded-full border border-ink/20 px-3.5 py-2">
                        {p}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                    <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-lime max-w-full !whitespace-normal !leading-tight">
                      {live ? t.live : t.ask} <span className="arrow">↗</span>
                    </a>
                    <TLink href={`/${locale}/work/${c.id}`} className="btn btn-ghost max-w-full !whitespace-normal !leading-tight" data-cursor="view" data-cursor-label="+">
                      {t.caseLink} <span className="arrow">↘</span>
                    </TLink>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {t.trust.map((x, i) => (
            <li key={x.t} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }}>
              <p className="flex items-center gap-3 font-semibold">
                <span className="h-2 w-2 rounded-full bg-lime" aria-hidden />
                {x.t}
              </p>
              <p className="mt-2 text-mute">{x.d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-3xl text-sm text-mute" data-reveal>
          {t.note}
        </p>

        <div className="mt-16 flex flex-col items-start justify-between gap-8 border-t border-ink/15 pt-12 md:flex-row md:items-center" data-reveal>
          <p className="display max-w-3xl text-[clamp(1.5rem,3.2vw,3rem)] !leading-[1.1]">{t.closing}</p>
          <Magnetic>
            <TLink href={`/${locale}/dashboard`} className="btn btn-lime">
              {t.dashCta} <span className="arrow">↗</span>
            </TLink>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
