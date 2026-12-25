import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import { getDict } from "@/content";
import { euro, fullDay } from "@/lib/admin/format";
import type { Quote } from "@/lib/admin/quotes";
import { SITE } from "@/lib/site";

/** A quote as the client reads it, in the client's language. Also shown in the admin before it is sent. Prints on white paper. */
export default function QuoteSheet({ quote: q, children }: { quote: Quote; children?: ReactNode }) {
  const d = getDict(q.locale);
  const t = d.quote;
  const half = Math.floor(q.total / 2);
  const money = (cents: number) => euro(cents, q.locale);
  const plan = { half: [[t.start, money(q.total - half)], [t.end, money(half)]], end: [[t.once, money(q.total)]], month: [[t.monthly, money(q.total)]], none: [] }[q.plan];
  return (
    <article lang={q.locale} dir={q.locale === "ar" ? "rtl" : "ltr"} className="quote glass overflow-hidden text-start [--fill:rgba(11,13,15,0.84)]">
      <header className="bg-lime p-6 text-bg md:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="flex items-center gap-3" dir="ltr">
            <Logo className="h-[22px] w-auto" />
            <span className="text-[0.78rem] font-bold tracking-[0.18em]">STUDIO</span>
          </span>
          <span className="font-semibold tabular-nums">
            {t.title} <bdi>{q.number}</bdi>
          </span>
        </div>
        <h1 className="display mt-10 text-[clamp(1.7rem,1rem+3.4vw,3.2rem)] !leading-[1.08] [overflow-wrap:anywhere] md:mt-14">{q.title}</h1>
        <p className="mt-4 text-[1.1rem] font-medium">
          {t.to} <bdi className="font-bold">{q.name}</bdi>
        </p>
      </header>

      <div className="p-6 md:p-10">
        <h2 className="text-sm font-semibold text-ink/65">{t.items}</h2>
        <ul className="mt-2">
          {q.items.map((line, i) => (
            <li key={i} className="flex items-baseline justify-between gap-6 border-b border-ink/12 py-4">
              <span className="min-w-0 text-[1.05rem] [overflow-wrap:anywhere]">{line.label}</span>
              <span className="shrink-0 font-semibold tabular-nums">{line.amount ? money(line.amount) : ""}</span>
            </li>
          ))}
        </ul>
        <p className="flex items-baseline justify-between gap-6 pt-6">
          <span className="text-[1.05rem] font-semibold">{t.total}</span>
          <span className="text-[clamp(2rem,1.4rem+2.4vw,3rem)] font-bold leading-none tracking-tight tabular-nums">
            {money(q.total)}
            {q.plan === "month" && <span className="text-base font-semibold tracking-normal text-ink/65"> {d.pricing.perMonth}</span>}
          </span>
        </p>

        <dl className="mt-9 grid gap-x-10 gap-y-6 border-t border-ink/12 pt-7 sm:grid-cols-2">
          {plan.length > 0 && (
            <div>
              <dt className="text-sm text-ink/65">{t.pay}</dt>
              {plan.map(([label, value]) => (
                <dd key={label} className="mt-1 flex justify-between gap-4 font-semibold">
                  {label} <span className="tabular-nums">{value}</span>
                </dd>
              ))}
            </div>
          )}
          {q.days !== null && (
            <div>
              <dt className="text-sm text-ink/65">{t.delivery}</dt>
              <dd className="mt-1 font-semibold">{t.days.replace("{n}", String(q.days))}</dd>
            </div>
          )}
          <div>
            <dt className="text-sm text-ink/65">{t.valid}</dt>
            <dd className="mt-1 font-semibold">{fullDay(q.valid_on, q.locale)}</dd>
          </div>
        </dl>
        {q.service !== "creative" && <p className="mt-7 text-ink/75">{d.pricing.groups[q.service].note}</p>}
        {q.note && <p className="mt-4 whitespace-pre-wrap [overflow-wrap:anywhere]">{q.note}</p>}
        {children}
        <p className="mt-9 border-t border-ink/12 pt-5 text-sm text-ink/65">
          BO Studio, Sfax · <bdi>{SITE.email}</bdi> · <bdi>{SITE.whatsappDisplay}</bdi>
        </p>
      </div>
    </article>
  );
}
