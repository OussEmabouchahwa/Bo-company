import type { Metadata } from "next";
import Link from "next/link";
import { OpenSheet } from "@/components/admin/forms";
import { LeadChip } from "@/components/admin/leads";
import { Empty, Filters, PANEL, PageHead, SearchBox } from "@/components/admin/ui";
import { countLeads, getLeads } from "@/lib/admin/data";
import { ago, euro } from "@/lib/admin/format";
import { LEAD_STATUS, LEAD_STATUSES, offerName } from "@/lib/admin/offers";
import { cx } from "@/lib/utils";

export const metadata: Metadata = { title: "Demandes" };

const COLUMNS = "md:grid md:grid-cols-[1.3fr_1.6fr_90px_130px_130px] md:items-center md:gap-5";

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ statut?: string; q?: string }> }) {
  const { statut, q = "" } = await searchParams;
  const status = LEAD_STATUSES.find((s) => s === statut) ?? null;
  const search = String(q).slice(0, 80);
  const [leads, counts] = await Promise.all([getLeads(status, search), countLeads()]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return (
    <>
      <PageHead title="Demandes" sub="Le formulaire du site les ajoute tout seul. Un devis est promis sous 24 heures.">
        <OpenSheet sheet="new-lead">Nouvelle demande</OpenSheet>
      </PageHead>
      <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <Filters
          label="Filtrer par étape"
          items={[
            { href: "/admin/demandes", label: "Toutes", count: total, active: !status },
            ...LEAD_STATUSES.map((s) => ({ href: `/admin/demandes?statut=${s}`, label: s === "talking" || s === "quoted" ? LEAD_STATUS[s] : `${LEAD_STATUS[s]}s`, count: counts[s], active: s === status })),
          ]}
        />
        <SearchBox action="/admin/demandes" value={search} keep={{ statut: status }} label="Chercher une demande" placeholder="Nom, contact ou message" />
      </div>
      {leads.length ? (
        <section className={cx(PANEL, "!py-2")}>
          <div className={cx(COLUMNS, "hidden border-b border-ink/10 py-3 text-sm text-ink/60")} aria-hidden>
            <span>Nom</span>
            <span>Demande</span>
            <span className="text-end">Prix</span>
            <span>Reçue</span>
            <span>Étape</span>
          </div>
          <ul>
            {leads.map((l) => (
              <li key={l.id} className={cx(COLUMNS, "relative border-b border-ink/10 py-3.5 last:border-0 hover:bg-ink/[0.03]")}>
                <p className="min-w-0">
                  <Link href={`/admin/demandes/${l.id}`} className="block truncate text-left font-semibold after:absolute after:inset-0" dir="auto">
                    {l.name || "Sans nom"}
                  </Link>
                  <span className="block truncate text-sm text-ink/60">{l.contact || "Pas de contact laissé"}</span>
                </p>
                <p className="mt-2 min-w-0 md:mt-0">
                  <span className="block truncate">{offerName(l.service, l.package)}</span>
                  <span className="block truncate text-left text-sm text-ink/60" dir="auto">
                    {l.brief}
                  </span>
                </p>
                <p className="hidden text-end font-semibold tabular-nums md:block">{l.price ? euro(l.price) : <span className="text-sm font-normal text-ink/60">Sur devis</span>}</p>
                <p className="hidden text-sm text-ink/75 md:block">{ago(l.created_at)}</p>
                <div className="mt-2.5 flex items-center justify-between gap-3 text-sm text-ink/70 md:mt-0">
                  <LeadChip status={l.status} />
                  <span className="md:hidden">
                    {l.price ? `${euro(l.price)} · ` : ""}
                    {ago(l.created_at)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : total ? (
        <Empty title="Aucune demande ne correspond.">Changez le filtre ou le mot cherché.</Empty>
      ) : (
        <Empty title="Aucune demande pour l'instant.">Celles envoyées depuis le formulaire du site arrivent ici toutes seules. Ajoutez à la main celles reçues sur Instagram ou au téléphone.</Empty>
      )}
    </>
  );
}
