import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AutoVideo from "@/components/AutoVideo";
import MediaFrame from "@/components/MediaFrame";
import TLink from "@/components/TLink";
import Split from "@/components/Split";
import Magnetic from "@/components/Magnetic";
import { CASES, caseBySlug } from "@/lib/cases";
import { DEMO_LINKS, LOCALES, isLocale, waLink } from "@/lib/site";
import { getDict } from "@/content";
import { cx } from "@/lib/utils";

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => CASES.map((c) => ({ locale, slug: c.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !caseBySlug(slug)) return {};
  const t = getDict(locale).cases[slug];
  return {
    title: t.title,
    description: t.summary,
    alternates: { canonical: `/${locale}/work/${slug}`, languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}/work/${slug}`])) },
    openGraph: { title: t.title, description: t.summary, images: [caseBySlug(slug)!.cover.src] },
  };
}

const RATIO: Record<string, string> = { "9/16": "aspect-[9/16]", "16/10": "aspect-[16/10]", "4/5": "aspect-[4/5]", "1/1": "aspect-square", "16/9": "aspect-video" };

export default async function CasePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const meta = caseBySlug(slug);
  if (!meta) notFound();
  const d = getDict(locale);
  const t = d.cases[slug];
  const c = d.case;
  const rtl = locale === "ar";
  const idx = CASES.findIndex((x) => x.slug === slug);
  const next = CASES[(idx + 1) % CASES.length];
  const nextT = d.cases[next.slug];
  const live = DEMO_LINKS[slug];
  const demoHref = live || waLink(d.agents.askMsg + t.title);
  const isPairMixed = meta.gallery.length === 2 && meta.gallery.some((g) => g.ratio === "16/10") && meta.gallery.some((g) => g.ratio === "9/16");
  const isPairSame = meta.gallery.length === 2 && !isPairMixed;
  const isPairPortrait = isPairSame && meta.gallery.every((g) => g.ratio === "9/16");

  const linkItems = [
    ...meta.links.map((l) => ({ label: l.key === "live" ? c.live : c.github, href: l.href })),
    ...(meta.category === "ai" ? [{ label: live ? d.agents.live : c.demo, href: demoHref }] : []),
  ];

  return (
    <article>
      <header className="wrap pb-12 pt-[clamp(110px,14vw,190px)]">
        <TLink href={`/${locale}#work`} className="group label inline-flex min-h-11 items-center gap-2 text-mute hover:text-lime">
          <span className="inline-block scale-x-[-1] transition-transform duration-300 group-hover:-translate-x-0.5 rtl:scale-x-100 rtl:group-hover:translate-x-0.5">↗</span> {c.back}
        </TLink>
        <p className="label mt-10 block w-fit rounded-full bg-lime px-3.5 py-2 text-bg">{d.categories[meta.category]}</p>
        <h1 className="display mt-6 text-[min(9vw,9.5rem)] !leading-[0.92]">
          <Split text={t.title} rtl={rtl} />
        </h1>
        <p className="mt-8 max-w-2xl text-[clamp(1.15rem,1.8vw,1.6rem)] font-medium leading-snug" data-reveal>
          {t.summary}
        </p>
        <dl className="mt-12 grid gap-x-8 gap-y-6 border-t border-ink/15 pt-8 sm:grid-cols-2 lg:grid-cols-4" data-reveal>
          {[
            [c.client, t.client],
            [c.role, t.role],
            [c.year, meta.year],
            [c.stack, meta.stack.join(" · ")],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="label text-mute">{k}</dt>
              <dd className="mt-1.5 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </header>

      {/* cover */}
      <div className="wrap">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-panel md:aspect-[16/8]" data-reveal>
          {meta.category === "video" ? (
            <MediaFrame kind="reel" src={meta.loop!} poster={meta.poster} sound soundOn={c.soundOn} soundOff={c.soundOff} />
          ) : meta.loop ? (
            <AutoVideo src={meta.loop} poster={meta.poster} className="h-full w-full" />
          ) : (
            <MediaFrame kind="shot" src={meta.cover.src} sizes="100vw" />
          )}
          </div>
      </div>

      <section className="wrap grid gap-14 py-[clamp(70px,10vw,150px)] md:grid-cols-2" aria-label={`${c.challenge} / ${c.solution}`}>
        <div data-reveal>
          <h2 className="display text-[clamp(1.8rem,3.4vw,3.2rem)] text-lime">{c.challenge}</h2>
          <p className="mt-6 text-[1.1rem] text-ink/85">{t.challenge}</p>
        </div>
        <div data-reveal style={{ ["--d" as string]: "120ms" }}>
          <h2 className="display text-[clamp(1.8rem,3.4vw,3.2rem)] text-lime">{c.solution}</h2>
          <p className="mt-6 text-[1.1rem] text-ink/85">{t.solution}</p>
        </div>
      </section>

      {/* visual showcase */}
      {meta.gallery.length > 0 && <section className="bg-panel py-[clamp(60px,8vw,130px)]" aria-labelledby="show">
        <div className="wrap">
          <h2 id="show" className="display mb-10 text-[clamp(1.8rem,4vw,3.6rem)]">
            {c.showcase}
          </h2>
          <ul
            className={cx(
              "gap-4",
              isPairMixed
                ? "grid md:grid-cols-[1.65fr_1fr]"
                : isPairSame
                  ? cx("grid sm:grid-cols-2", isPairPortrait && "max-w-4xl")
                  : meta.gallery.every((g) => g.type === "video")
                    ? "grid grid-cols-2 md:grid-cols-3"
                    : cx("columns-2 [&>li]:mb-4 [&>li]:break-inside-avoid", meta.gallery.length === 6 ? "md:columns-3" : "md:columns-4"),
            )}
          >
            {meta.gallery.map((g, i) => (
              <li
                key={i}
                className={cx(
                  "relative overflow-hidden rounded-2xl bg-bg ring-1 ring-ink/10",
                  RATIO[g.ratio],
                  isPairMixed && "md:aspect-auto md:h-[clamp(360px,42vw,540px)]",
                )}
                data-reveal
                style={{ ["--d" as string]: `${(i % 4) * 70}ms` }}
              >
                {g.type === "video" ? (
                  <AutoVideo src={g.src} poster={g.poster} sound soundOn={c.soundOn} soundOff={c.soundOff} className="absolute inset-0" />
                ) : (
                  <MediaFrame kind="shot" src={g.src} sizes={isPairMixed ? "(max-width:768px) 100vw, 55vw" : "(max-width:768px) 50vw, 25vw"} className="absolute inset-0" />
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>}
      {t.note && <p className="wrap mt-8 text-sm text-ink/70">{t.note}</p>}

      <section className="wrap grid gap-12 py-[clamp(70px,10vw,150px)] md:grid-cols-[1fr_1.2fr]">
        <h2 className="display text-[clamp(1.8rem,4vw,3.6rem)]" data-reveal>
          {c.delivered}
        </h2>
        <ul data-reveal>
          {t.delivered.map((x, i) => (
            <li key={i} className="flex gap-4 border-t border-ink/15 py-5 text-[1.05rem]">
              <span className="display w-8 shrink-0 text-lime">{i + 1}</span>
              {x}
            </li>
          ))}
          <li className="border-t border-ink/15" />
        </ul>
        {linkItems.length > 0 && (
          <div className="md:col-span-2" data-reveal>
            <h3 className="label mb-4 text-mute">{c.links}</h3>
            <div className="flex flex-wrap gap-3">
              {linkItems.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn-lime">
                  {l.label} <span className="arrow">↗</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* next */}
      <TLink href={`/${locale}/work/${next.slug}`} data-cursor="view" data-cursor-label="→" className="group relative block overflow-hidden border-t border-ink/15 py-[clamp(60px,9vw,140px)]">
        <div className="wrap">
          <p className="label text-mute">{c.next}</p>
          <p className="display mt-4 text-[min(9vw,9rem)] !leading-[0.95] transition-colors duration-500 group-hover:text-lime">{nextT.title}</p>
        </div>
      </TLink>

      <section className="bg-lime py-[clamp(50px,7vw,100px)] text-bg">
        <div className="wrap flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <p className="display text-[clamp(1.8rem,4.4vw,4rem)] !leading-[1]">{c.cta}</p>
          <Magnetic>
            <TLink href={`/${locale}#contact`} className="btn !bg-bg !text-ink">
              {c.ctaBtn} <span className="arrow">↗</span>
            </TLink>
          </Magnetic>
        </div>
      </section>
    </article>
  );
}
