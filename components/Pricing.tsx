"use client";

import Split from "./Split";
import TLink from "./TLink";
import { PRICING, formatEuro } from "@/lib/pricing";
import type { Locale } from "@/lib/site";
import type { Dict } from "@/content";
import { pickPackage } from "@/lib/utils";

export default function Pricing({ locale, t }: { locale: Locale; t: Dict["pricing"] }) {
  const rtl = locale === "ar";
  return (
    <section id="pricing" className="wrap scroll-mt-10 py-[clamp(70px,10vw,160px)]" aria-labelledby="pricing-title">
      <div className="mb-14 grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
        <h2 id="pricing-title" className="display text-[clamp(2.2rem,5.2vw,5rem)]">
          <Split text={t.title} rtl={rtl} />
        </h2>
        <p className="max-w-md text-mute" data-reveal>
          {t.intro}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {PRICING.map((g, gi) => {
          const gt = t.groups[g.id];
          return (
            <article key={g.id} className="flex flex-col rounded-3xl bg-panel p-6 ring-1 ring-ink/10 transition-colors duration-500 hover:ring-lime/60 md:p-8" data-reveal style={{ ["--d" as string]: `${gi * 100}ms` }}>
              <h3 className="display text-[clamp(1.3rem,2vw,1.8rem)] !leading-[1.1]">{gt.name}</h3>
              <ul className="mt-8 flex flex-col">
                {g.rows.map((r) => (
                  <li key={r.id} className="border-t border-ink/12">
                    <a
                      href="#contact"
                      onClick={() => pickPackage({ service: g.id, pkg: r.id })}
                      className="group/row flex items-baseline justify-between gap-4 py-4 transition-colors hover:text-lime"
                    >
                      <span className="text-ink/85 transition-colors group-hover/row:text-lime">{gt.rows[r.id]}</span>
                      <span className="shrink-0 text-end">
                        {r.from && <span className="label me-2 text-mute">{t.from}</span>}
                        <span className="display text-[1.5rem] text-lime">{formatEuro(r.price, locale)}</span>
                        {r.monthly && <span className="label ms-1 text-mute">{t.perMonth}</span>}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-auto border-t border-ink/12 pt-5 text-sm text-mute">{gt.note}</p>
            </article>
          );
        })}
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-[1.4fr_1fr]" data-reveal>
        <ul className="flex flex-col gap-3">
          {t.terms.map((x) => (
            <li key={x} className="flex gap-3 text-ink/85">
              <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-lime" aria-hidden />
              {x}
            </li>
          ))}
        </ul>
        <div className="md:text-end">
          <TLink href="#contact" className="btn btn-lime">
            {t.cta} <span className="arrow">↘</span>
          </TLink>
        </div>
      </div>
    </section>
  );
}
