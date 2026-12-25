import type { Metadata } from "next";
import Link from "next/link";
import { CELL, Filters, PANEL, PageHead } from "@/components/admin/ui";
import { count } from "@/lib/admin/agenda";
import { getFigures } from "@/lib/admin/data";
import { euro } from "@/lib/admin/format";
import { SERVICE } from "@/lib/admin/offers";
import { cx } from "@/lib/utils";

export const metadata: Metadata = { title: "Chiffres" };

const PERIODS = [
  { days: 30, slug: "", label: "30 jours" },
  { days: 90, slug: "?periode=90", label: "90 jours" },
  { days: 365, slug: "?periode=365", label: "12 mois" },
];
const LANGUAGE: Record<string, string> = { fr: "Français", en: "Anglais", es: "Espagnol", ar: "Arabe" };

export default async function FiguresPage({ searchParams }: { searchParams: Promise<{ periode?: string }> }) {
  const { periode } = await searchParams;
  const period = PERIODS.find((p) => String(p.days) === periode) ?? PERIODS[0];
  const f = await getFigures(period.days);
  const share = (n: number) => (f.received ? Math.round((n / f.received) * 100) : 0);
  const languages = Object.entries(Object.groupBy(f.languages, (l) => l)).map(([l, list]) => ({ label: LANGUAGE[l] ?? l, n: list!.length })).sort((a, b) => b.n - a.n);
  const figures = [
    ["Encaissé", euro(f.income.now), `${euro(f.income.earlier)} sur la période d'avant`],
    ["Demandes reçues", String(f.received), `${f.receivedBefore} sur la période d'avant`],
    ["Demandes gagnées", `${share(f.won)} %`, f.received ? `${f.won} sur ${f.received}` : "Aucune demande"],
    ["Projet moyen", f.projects.average ? euro(Math.round(f.projects.average / 100) * 100) : "·", count(f.projects.n, "projet")],
  ];
  const funnel = [
    ["Demandes reçues", f.received],
    ["Devis envoyés", f.quoted],
    ["Projets gagnés", f.won],
  ] as const;
  return (
    <>
      <PageHead title="Chiffres" sub="D'où vient le travail, et ce qu'il rapporte.">
        <Filters label="Période" items={PERIODS.map((p) => ({ href: `/admin/chiffres${p.slug}`, label: p.label, active: p === period }))} />
      </PageHead>
      <dl className="glass grid grid-cols-2 xl:grid-cols-4">
        {figures.map(([label, value, note]) => (
          <div key={label} className={CELL}>
            <dt className="text-sm text-ink/75">{label}</dt>
            <dd className="mt-2 text-[1.6rem] font-bold leading-none tracking-tight tabular-nums md:text-[2rem]">{value}</dd>
            <dd className="mt-2 text-sm text-ink/65">{note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr]">
        <section className={PANEL}>
          <h2 className="font-semibold">De la demande au projet</h2>
          <p className="mt-1 text-sm text-ink/65">Demandes arrivées sur la période</p>
          {f.received ? (
            <ol className="mt-6 flex flex-col gap-3">
              {funnel.map(([label, n], i) => (
                <li key={label} className="relative flex h-[72px] items-center justify-between gap-4 overflow-hidden rounded-2xl bg-ink/[0.06] px-5">
                  <span className={cx("absolute inset-y-0 start-0 rounded-2xl", i === funnel.length - 1 ? "border-lime bg-lime/20 sm:border-e-4" : "bg-ink/20")} style={{ width: `${Math.max(share(n), 1)}%` }} aria-hidden />
                  <span className="relative font-semibold">{label}</span>
                  <span className="relative text-end">
                    <span className="block text-xl font-bold leading-none tabular-nums">{n}</span>
                    <span className="text-sm tabular-nums text-ink/75">{share(n)} %</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-5 text-ink/70">Aucune demande sur cette période.</p>
          )}
        </section>
        <Bars title="Encaissé par service" note="Paiements reçus sur la période" empty="Aucun paiement sur cette période." rows={f.services.map((s) => ({ label: SERVICE[s.service], value: euro(s.total), size: s.total }))} />
        <Bars title="Meilleurs clients" note="Ce qu'ils ont payé sur la période" empty="Aucun paiement sur cette période." rows={f.clients.map((c) => ({ label: c.name, value: euro(c.total), size: c.total, href: `/admin/clients/${c.id}` }))} />
        <Bars title="Langue des demandes" note="Choisie par les visiteurs du site" empty="Aucune demande du site sur cette période." rows={languages.map((l) => ({ label: l.label, value: String(l.n), size: l.n }))} />
      </div>
    </>
  );
}

function Bars({ title, note, empty, rows }: { title: string; note: string; empty: string; rows: { label: string; value: string; size: number; href?: string }[] }) {
  return (
    <section className={PANEL}>
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-ink/65">{note}</p>
      {rows.length ? (
        <ul className="mt-5 flex flex-col gap-4">
          {rows.map((r) => (
            <li key={r.label} className="relative">
              <p className="flex justify-between gap-4">
                {r.href ? (
                  <Link href={r.href} className="after:absolute after:-inset-y-2 after:inset-x-0 hover:underline">
                    <bdi>{r.label}</bdi>
                  </Link>
                ) : (
                  <span>{r.label}</span>
                )}
                <span className="font-semibold tabular-nums">{r.value}</span>
              </p>
              <div className="mt-2 h-2 rounded-full bg-ink/10" aria-hidden>
                <div className="h-full rounded-full bg-ink/75" style={{ width: `${(r.size / rows[0].size) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-5 text-ink/70">{empty}</p>
      )}
    </section>
  );
}
