import type { Metadata } from "next";
import Link from "next/link";
import ClientForm from "@/components/admin/ClientForm";
import { Sheet } from "@/components/admin/forms";
import { Empty, PANEL, PageHead, SearchBox } from "@/components/admin/ui";
import { count } from "@/lib/admin/agenda";
import { getClients } from "@/lib/admin/data";
import { euro } from "@/lib/admin/format";
import { cx } from "@/lib/utils";

export const metadata: Metadata = { title: "Clients" };

const COLUMNS = "md:grid md:grid-cols-[1.4fr_1.4fr_100px_110px_110px] md:items-center md:gap-5";

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const search = String((await searchParams).q ?? "").slice(0, 80);
  const clients = await getClients(search);
  return (
    <>
      <PageHead title="Clients" sub={search ? undefined : count(clients.length, "client")}>
        <Sheet label="Nouveau client" title="Nouveau client" icon="plus">
          <ClientForm />
        </Sheet>
      </PageHead>
      {(clients.length > 0 || search) && (
        <div className="mb-5">
          <SearchBox action="/admin/clients" value={search} label="Chercher un client" placeholder="Nom, entreprise ou contact" />
        </div>
      )}
      {clients.length ? (
        <section className={cx(PANEL, "!py-2")}>
          <div className={cx(COLUMNS, "hidden border-b border-ink/10 py-3 text-sm text-ink/60")} aria-hidden>
            <span>Nom</span>
            <span>Contact</span>
            <span>Projets</span>
            <span className="text-end">Payé</span>
            <span className="text-end">À payer</span>
          </div>
          <ul>
            {clients.map((c) => (
              <li key={c.id} className={cx(COLUMNS, "relative border-b border-ink/10 py-3.5 last:border-0 hover:bg-ink/[0.03]")}>
                <p className="min-w-0">
                  <Link href={`/admin/clients/${c.id}`} className="block truncate text-left font-semibold after:absolute after:inset-0" dir="auto">
                    {c.name}
                  </Link>
                  <span className="block truncate text-left text-sm text-ink/60" dir="auto">
                    {c.company}
                  </span>
                </p>
                <p className="min-w-0 truncate text-sm text-ink/75">{[c.phone, c.email].filter(Boolean).join(" · ") || "Pas de contact"}</p>
                <p className="hidden tabular-nums md:block">{c.projects}</p>
                <p className="hidden text-end font-semibold tabular-nums md:block">{euro(c.paid)}</p>
                <p className={cx("hidden text-end font-semibold tabular-nums md:block", !c.owed && "text-ink/50")}>{euro(c.owed)}</p>
                <p className="mt-2 text-sm md:hidden">
                  {count(c.projects, "projet")} · payé {euro(c.paid)}
                  {c.owed > 0 && <strong> · à payer {euro(c.owed)}</strong>}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : search ? (
        <Empty title="Aucun client ne correspond.">Essayez un autre mot, ou un bout du numéro.</Empty>
      ) : (
        <Empty title="Aucun client pour l'instant.">Un client est créé tout seul quand vous transformez une demande en projet. Vous pouvez aussi l'ajouter à la main.</Empty>
      )}
    </>
  );
}
