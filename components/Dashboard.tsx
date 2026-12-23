"use client";

import { useState } from "react";
import TLink from "./TLink";
import type { Dict } from "@/content";
import { SAMPLE, SERVICES, getStats, type Period, type ServiceId } from "@/lib/saas";
import { DEMO_LINKS, waLink, type Locale } from "@/lib/site";
import { cx } from "@/lib/utils";

const CARD = "rounded-3xl bg-panel p-6 ring-1 ring-ink/10 md:p-8";

function Shares({ title, labels, values }: { title: string; labels: string[]; values: number[] }) {
  return (
    <section className={CARD}>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-6 flex flex-col gap-5">
        {labels.map((l, i) => (
          <li key={l}>
            <p className="flex justify-between gap-4 text-sm">
              <span>{l}</span>
              <span className="tabular-nums text-ink/70">{values[i]}%</span>
            </p>
            <div className="mt-2 h-2 rounded-full bg-ink/10" aria-hidden>
              <div className="h-full rounded-full bg-lime transition-[width] duration-500" style={{ width: `${values[i]}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Example client dashboard: pick a service, see its numbers, try its demo or ask for it on WhatsApp. */
export default function Dashboard({ locale, t }: { locale: Locale; t: Dict["dashboard"] }) {
  const [id, setId] = useState<ServiceId>("shop");
  const [period, setPeriod] = useState<Period>(30);
  const [hover, setHover] = useState<number | null>(null);

  const s = t.services[id];
  const stats = getStats(id, period);
  const demo = DEMO_LINKS[SAMPLE[id].demo ?? ""];
  const tag = locale === "ar" ? "ar-TN-u-nu-latn" : locale;
  const num = (n: number, currency?: string) => new Intl.NumberFormat(tag, currency ? { style: "currency", currency, maximumFractionDigits: 0 } : {}).format(n);
  const day = (d: Date) => new Intl.DateTimeFormat(tag, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(d);
  const values = [num(stats.orders), num(stats.messages), num(stats.third, stats.currency), num(stats.handoff)];
  const shown = hover === null ? stats.best : stats.daily[hover];

  return (
    <div className="wrap pb-[clamp(70px,10vw,150px)]">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <fieldset>
          <legend className="label mb-3 text-mute">{t.pick}</legend>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((x) => (
              <button key={x} type="button" aria-pressed={x === id} onClick={() => { setId(x); setHover(null); }} className={cx("min-h-11 rounded-full border px-5 font-bold transition-colors", x === id ? "border-lime bg-lime text-bg" : "border-ink/25 hover:border-lime")}>
                {t.services[x].name}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="label mb-3 text-mute">{t.period}</legend>
          <div className="flex gap-2">
            {([7, 30] as const).map((p) => (
              <button key={p} type="button" aria-pressed={p === period} onClick={() => { setPeriod(p); setHover(null); }} className={cx("min-h-11 rounded-full border px-5 text-sm font-semibold transition-colors", p === period ? "border-ink bg-ink text-bg" : "border-ink/25 hover:border-ink")}>
                {t.days[p]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-ink/85">{s.line}</p>
        <span className="label rounded-full border border-ink/25 px-3 py-1.5 text-ink/70">{t.sample}</span>
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-live="polite">
        {s.kpis.map((k, i) => (
          <div key={k} className="flex flex-col justify-between gap-4 rounded-3xl bg-panel p-4 ring-1 ring-ink/10 sm:p-5 md:p-7">
            <dt className="text-sm text-ink/70">{k}</dt>
            <dd className="text-[clamp(1.2rem,5.4vw,1.7rem)] md:text-[clamp(1.7rem,3vw,2.8rem)] font-bold leading-none">{values[i]}</dd>
          </div>
        ))}
      </dl>

      <section className={cx(CARD, "mt-4")}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-semibold">
            {s.kpis[0]} · {t.perDay}
          </h2>
          <p className="text-sm text-ink/70">
            {hover === null && `${t.best} · `}
            {day(shown.date)} · <strong className="text-ink">{shown.n}</strong>
          </p>
        </div>
        <div className="mt-8 flex h-48 items-stretch gap-0.5 border-b border-ink/20" onPointerLeave={() => setHover(null)} aria-hidden>
          {stats.daily.map((d, i) => (
            <div key={d.date.getTime()} className="flex flex-1 items-end justify-center" onPointerEnter={() => setHover(i)}>
              <div className={cx("w-full max-w-6 rounded-t bg-lime transition-opacity", hover !== null && hover !== i && "opacity-40")} style={{ height: `${(d.n / stats.best.n) * 100}%` }} />
            </div>
          ))}
        </div>
        <p className="mt-3 flex justify-between text-xs text-ink/70" aria-hidden>
          <span>{day(stats.daily[0].date)}</span>
          <span>{day(stats.daily[period - 1].date)}</span>
        </p>
        <table className="sr-only">
          <caption>{`${s.kpis[0]} · ${t.perDay}`}</caption>
          <tbody>
            {stats.daily.map((d) => (
              <tr key={d.date.getTime()}>
                <th scope="row">{day(d.date)}</th>
                <td>{d.n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Shares title={s.top} labels={s.tops} values={SAMPLE[id].tops} />
        <Shares title={t.sources} labels={s.sources} values={SAMPLE[id].sources} />
        <section className={CARD}>
          <h2 className="font-semibold">{t.recent}</h2>
          <ul className="mt-3">
            {s.recent.map((r, i) => {
              const wait = SAMPLE[id].waiting.includes(i);
              return (
                <li key={r} className="flex items-center justify-between gap-4 border-b border-ink/10 py-3.5 text-sm last:border-0">
                  {r}
                  <span className={cx("shrink-0 rounded-full px-3 py-1 text-xs font-bold", wait ? "bg-lime text-bg" : "border border-ink/25 text-ink/70")}>{wait ? t.status.wait : t.status.done}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="mt-10 flex flex-wrap items-center gap-3">
        <a href={waLink(t.activateMsg + s.name)} target="_blank" rel="noopener noreferrer" className="btn btn-lime">
          {t.activate} <span className="arrow">↗</span>
        </a>
        {demo && (
          <a href={demo} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
            {t.demo} <span className="arrow">↗</span>
          </a>
        )}
        <TLink href={`/${locale}#pricing`} className="btn btn-ghost">
          {t.price} <span className="arrow">↘</span>
        </TLink>
      </div>
      <p className="mt-6 max-w-3xl text-sm text-ink/70">{t.note}</p>
    </div>
  );
}
