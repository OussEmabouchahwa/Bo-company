import type { Metadata } from "next";
import { Payments } from "@/components/admin/payments";
import { Empty, Filters, PANEL, PageHead, QUIET } from "@/components/admin/ui";
import { getPaid, getReceived, getUnpaid, type Payment } from "@/lib/admin/data";
import { euro, monthName, today } from "@/lib/admin/format";
import { cx } from "@/lib/utils";

export const metadata: Metadata = { title: "Paiements" };

const VIEWS = [
  { vue: undefined, label: "À encaisser", empty: "Personne ne vous doit d'argent." },
  { vue: "retard", label: "En retard", empty: "Aucun paiement en retard." },
  { vue: "payes", label: "Payés", empty: "Aucun paiement reçu pour l'instant." },
];

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ vue?: string }> }) {
  const { vue } = await searchParams;
  const view = VIEWS.find((v) => v.vue === vue) ?? VIEWS[0];
  const [unpaid, paid, received] = await Promise.all([getUnpaid(), view.vue === "payes" ? getPaid() : [], getReceived()]);
  const late = unpaid.filter((p) => p.late);
  const list = view.vue === "retard" ? late : view.vue === "payes" ? paid : unpaid;
  const sum = (payments: Payment[]) => payments.reduce((n, p) => n + p.amount, 0);
  const day = today();
  const figures = [
    ["À encaisser", sum(unpaid)],
    ["Dont en retard", sum(late)],
    [`Encaissé en ${monthName(day.slice(0, 7))}`, received.month],
    [`Encaissé en ${day.slice(0, 4)}`, received.year],
  ] as const;
  return (
    <>
      <PageHead title="Paiements" sub="Appuyez sur « Payé » dès que l'argent arrive : les chiffres de l'accueil suivent.">
        <a href="/admin/export/paiements" className={QUIET}>
          Télécharger pour Excel
        </a>
      </PageHead>
      <dl className="mb-5 grid grid-cols-2 overflow-hidden rounded-3xl bg-ink/10 ring-1 ring-ink/10 [gap:1px] xl:grid-cols-4">
        {figures.map(([label, value]) => (
          <div key={label} className="bg-panel p-4 md:p-6">
            <dt className="text-sm text-ink/75">{label}</dt>
            <dd className="mt-2 text-[1.5rem] font-bold leading-none tracking-tight tabular-nums md:text-[1.9rem]">{euro(value)}</dd>
          </div>
        ))}
      </dl>
      <div className="mb-5">
        <Filters label="Filtrer les paiements" items={VIEWS.map((v) => ({ href: `/admin/paiements${v.vue ? `?vue=${v.vue}` : ""}`, label: v.label, active: v === view }))} />
      </div>
      {list.length ? (
        <section className={cx(PANEL, "!py-2")}>
          <Payments list={list} />
        </section>
      ) : (
        <Empty title={view.empty}>Les paiements sont créés avec chaque projet. Ouvrez un projet pour en ajouter un.</Empty>
      )}
    </>
  );
}
