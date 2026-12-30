"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Split from "./Split";
import { PRICING, formatEuro } from "@/lib/pricing";
import { SITE, STATIC, waLink, type Locale } from "@/lib/site";
import type { Dict } from "@/content";
import { cx, type PickDetail } from "@/lib/utils";

type S = "video" | "ai" | "web" | "creative";
const ORDER: S[] = ["video", "ai", "web", "creative"];

export default function Builder({ locale, t, pricing }: { locale: Locale; t: Dict["builder"]; pricing: Dict["pricing"] }) {
  const rtl = locale === "ar";
  const [service, setService] = useState<S>("video");
  const [pkg, setPkg] = useState<string>("reel");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [brief, setBrief] = useState("");
  const [website, setWebsite] = useState("");

  const group = PRICING.find((g) => g.id === service);
  const row = group?.rows.find((r) => r.id === pkg) ?? group?.rows[0];

  const pick = (s: S) => {
    setService(s);
    const g = PRICING.find((x) => x.id === s);
    setPkg(g ? g.rows[0].id : "");
  };

  useEffect(() => {
    const onPick = (e: Event) => {
      const d = (e as CustomEvent<PickDetail>).detail;
      if (!d?.service) return;
      setService(d.service);
      const g = PRICING.find((x) => x.id === d.service);
      setPkg(d.pkg && g?.rows.some((r) => r.id === d.pkg) ? d.pkg : g ? g.rows[0].id : "");
    };
    window.addEventListener("bo:pick", onPick);
    return () => window.removeEventListener("bo:pick", onPick);
  }, []);

  const message = useMemo(() => {
    const lines = [t.msgIntro, "", `${t.msgService}: ${t.services[service]}`];
    if (group && row) lines.push(`${t.msgPackage}: ${pricing.groups[service].rows[row.id]} (${row.from ? pricing.from + " " : ""}${formatEuro(row.price, locale)}${row.monthly ? " " + pricing.perMonth : ""})`);
    if (name.trim()) lines.push(`${t.msgName}: ${name.trim()}`);
    if (contact.trim()) lines.push(`${t.msgContact}: ${contact.trim()}`);
    if (brief.trim()) lines.push("", `${t.msgBrief}: ${brief.trim()}`);
    return lines.join("\n");
  }, [t, pricing, service, group, row, name, contact, brief, locale]);

  // the request is also kept for /admin/demandes, once per version: if this fails the message still leaves by WhatsApp or e-mail
  const kept = useRef("");
  const keep = () => {
    const body = JSON.stringify({ service, package: row?.id ?? "", name, contact, brief, locale, website });
    if (STATIC || body === kept.current || !(name.trim() || contact.trim() || brief.trim())) return;
    kept.current = body;
    fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true })
      .then((r) => r.ok || Promise.reject())
      .catch(() => (kept.current = ""));
  };

  return (
    <section id="contact" className="relative scroll-mt-10 overflow-hidden bg-lime text-bg" aria-labelledby="contact-title">
      <div className="wrap grid grid-cols-1 gap-12 py-[clamp(70px,10vw,150px)] lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 id="contact-title" className="display text-[min(10.4vw,2.6rem)] sm:text-[clamp(2.6rem,5.6vw,6rem)] !leading-[0.95] [overflow-wrap:anywhere]">
            <Split text={t.title} rtl={rtl} />
          </h2>
          <p className="mt-8 max-w-md text-[1.1rem] font-medium" data-reveal>
            {t.sub}
          </p>
          <ul className="mt-8 flex flex-col font-semibold" data-reveal>
            <li>
              <a href={waLink("")} target="_blank" rel="noopener noreferrer" className="inline-block max-w-full py-2.5 underline decoration-2 underline-offset-4 [overflow-wrap:anywhere]">
                {t.whatsapp}: <span dir="ltr">{SITE.whatsappDisplay}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className="inline-block max-w-full py-2.5 underline decoration-2 underline-offset-4 [overflow-wrap:anywhere]">
                {t.email}: {SITE.email}
              </a>
            </li>
          </ul>
        </div>

        <form className="rounded-3xl bg-bg p-6 text-ink md:p-9" onSubmit={(e) => e.preventDefault()} data-reveal aria-label={t.title}>
          <fieldset>
            <legend className="label mb-4 text-lime">{t.s1}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ORDER.map((s) => (
                <button key={s} type="button" aria-pressed={service === s} onClick={() => pick(s)} className={cx("rounded-xl border px-3 py-3.5 text-sm font-bold transition-colors", service === s ? "border-lime bg-lime text-bg" : "border-ink/20 hover:border-lime")}>
                  {t.services[s]}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="label mb-4 text-lime">{t.s2}</legend>
            {group ? (
              <div className="flex flex-col gap-2">
                {group.rows.map((r) => (
                  <label key={r.id} className={cx("flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3.5 transition-colors", pkg === r.id ? "border-lime bg-lime/10" : "border-ink/15 hover:border-ink/40")}>
                    <span className="flex items-center gap-3">
                      <input type="radio" name="pkg" value={r.id} checked={pkg === r.id} onChange={() => setPkg(r.id)} className="accent-[#C5FF3D]" />
                      {pricing.groups[service].rows[r.id]}
                    </span>
                    <span className="shrink-0 font-bold text-lime">
                      {r.from && <span className="label me-1 text-mute">{pricing.from}</span>}
                      {formatEuro(r.price, locale)}
                      {r.monthly && <span className="label ms-1 text-mute">{pricing.perMonth}</span>}
                    </span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-ink/15 px-4 py-4 text-ink/80">{t.creativeNote}</p>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-panel2 px-4 py-4" aria-live="polite">
              <p>
                {row ? (
                  <>
                    <span className="label text-mute">{t.estimate}</span>{" "}
                    <span className="display text-2xl text-lime">{formatEuro(row.price, locale)}</span>
                    {row.monthly && <span className="label ms-1 text-mute">{pricing.perMonth}</span>}
                  </>
                ) : (
                  <span className="display text-xl text-lime">{t.quoteOnly}</span>
                )}
              </p>
              {row?.delivery && (
                <p className="text-sm text-mute">
                  {t.delivery}: <span className="text-ink">{pricing.delivery[row.delivery]}</span>
                </p>
              )}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="label mb-4 text-lime">{t.s3}</legend>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.namePh} aria-label={t.namePh} maxLength={80} autoComplete="name" className="w-full rounded-xl border border-ink/20 bg-transparent px-4 py-3.5 outline-none transition-colors placeholder:text-mute focus:border-lime" />
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder={t.contactPh} aria-label={t.contactPh} maxLength={120} className="mt-3 w-full rounded-xl border border-ink/20 bg-transparent px-4 py-3.5 outline-none transition-colors placeholder:text-mute focus:border-lime" />
            {/* trap for robots, people never see it */}
            <input value={website} onChange={(e) => setWebsite(e.target.value)} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -start-[9999px] size-px opacity-0" />
            <textarea value={brief} onChange={(e) => setBrief(e.target.value)} placeholder={t.briefPh} aria-label={t.briefPh} maxLength={4000} rows={4} className="mt-3 w-full resize-y rounded-xl border border-ink/20 bg-transparent px-4 py-3.5 outline-none transition-colors placeholder:text-mute focus:border-lime" />
          </fieldset>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <a href={waLink(message)} onClick={keep} target="_blank" rel="noopener noreferrer" className="btn btn-lime">
              {t.send} <span className="arrow">↗</span>
            </a>
            <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(t.mailSubject)}&body=${encodeURIComponent(message)}`} onClick={keep} className="label py-3.5 underline underline-offset-4 hover:text-lime">
              {t.mail}
            </a>
          </div>
          <p className="mt-5 text-sm text-mute">{t.hint}</p>
        </form>
      </div>
    </section>
  );
}
