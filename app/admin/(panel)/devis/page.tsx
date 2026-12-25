import type { Metadata } from "next";
import Link from "next/link";
import { OpenSheet } from "@/components/admin/forms";
import { QuoteChip } from "@/components/admin/quotes";
import { CELL, Empty, PANEL, PageHead } from "@/components/admin/ui";
import { ago, euro, shortDay } from "@/lib/admin/format";
import { getQuotes, type Quote } from "@/lib/admin/quotes";
import { cx } from "@/lib/utils";

export const metadata: Metadata = { title: "Devis" };

const COLUMNS = "md:grid md:grid-cols-[1.6fr_1fr_110px_150px_190px] md:items-center md:gap-5";

export default async function QuotesPage() {
  const quotes = await getQuotes();
  const sum = (list: Quote[]) => euro(list.reduce((n, q) => n + q.total, 0));
  const waiting = quotes.filter((q) => q.state === "sent" || q.state === "seen");
  const accepted = quotes.filter((q) => q.state === "accepted");
  const answered = quotes.filter((q) => q.state === "accepted" || q.state === "expired").length;
  const figures = [
    ["En attente d'une réponse", String(waiting.length), sum(waiting)],
    ["Ouverts par le client", String(quotes.filter((q) => q.state === "seen").length), "sans réponse"],
    ["Acceptés", String(accepted.length), sum(accepted)],
    ["Taux d'accord", answered ? `${Math.round((accepted.length / answered) * 100)} %` : "·", "sur les devis terminés"],
  ];
  return (
    <>
      <PageHead title="Devis" sub="Le client reçoit un lien dans sa langue, et accepte en un geste.">
        <OpenSheet sheet="new-quote">Nouveau devis</OpenSheet>
      </PageHead>
      {quotes.length ? (
        <>
          <dl className="glass mb-5 grid grid-cols-2 xl:grid-cols-4">
            {figures.map(([label, value, note]) => (
              <div key={label} className={CELL}>
                <dt className="text-sm text-ink/75">{label}</dt>
                <dd className="mt-2 text-[1.5rem] font-bold leading-none tracking-tight tabular-nums md:text-[1.9rem]">{value}</dd>
                <dd className="mt-2 text-sm text-ink/65">{note}</dd>
              </div>
            ))}
          </dl>
          <section className={cx(PANEL, "!py-2")}>
            <div className={cx(COLUMNS, "hidden border-b border-ink/10 py-3 text-sm text-ink/60")} aria-hidden>
              <span>Devis</span>
              <span>Client</span>
              <span className="text-end">Total</span>
              <span>Date</span>
              <span>Réponse</span>
            </div>
            <ul>
              {quotes.map((q) => (
                <li key={q.id} className={cx(COLUMNS, "relative border-b border-ink/10 py-3.5 last:border-0 hover:bg-ink/[0.03]")}>
                  <p className="min-w-0">
                    <Link href={`/admin/devis/${q.id}`} className="block truncate text-left font-semibold after:absolute after:inset-0" dir="auto">
                      {q.title}
                    </Link>
                    <span className="block text-sm tabular-nums text-ink/60">{q.number}</span>
                  </p>
                  <p className="hidden min-w-0 truncate md:block">
                    <bdi>{q.name}</bdi>
                  </p>
                  <p className="hidden text-end font-semibold tabular-nums md:block">{euro(q.total)}</p>
                  <p className="hidden text-sm text-ink/75 md:block">{q.sent_at ? `Envoyé ${ago(q.sent_at)}` : `Créé ${ago(q.created_at)}`}</p>
                  <div className="mt-2.5 flex items-center justify-between gap-3 text-sm text-ink/70 md:mt-0">
                    <QuoteChip state={q.state} />
                    <span className="md:hidden">
                      <bdi>{q.name}</bdi> · {euro(q.total)}
                    </span>
                    {(q.state === "sent" || q.state === "seen") && <span className="hidden 2xl:inline">jusqu'au {shortDay(q.valid_on)}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <Empty title="Aucun devis pour l'instant.">Ouvrez une demande et appuyez sur « Préparer le devis » : le nom, la formule et le prix sont déjà remplis.</Empty>
      )}
    </>
  );
}
