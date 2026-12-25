import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ClientForm from "@/components/admin/ClientForm";
import { ProjectForm } from "@/components/admin/NewProject";
import NoteForm from "@/components/admin/NoteForm";
import { ActionButton, Sheet } from "@/components/admin/forms";
import { LeadChip } from "@/components/admin/leads";
import { Chip, Facts, Icon, PANEL, PageHead, QUIET } from "@/components/admin/ui";
import { deleteClient } from "@/lib/admin/actions";
import { getClient, getClientHistory, getClients } from "@/lib/admin/data";
import { ago, dayOf, euro, shortDay, today, whatsapp } from "@/lib/admin/format";
import { PROJECT_STATUS, offerName } from "@/lib/admin/offers";

export const metadata: Metadata = { title: "Client" };

const ROW = "relative flex items-center justify-between gap-4 border-b border-ink/10 py-3.5 last:border-0";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const client = await getClient(Number((await params).id) || 0);
  if (!client) notFound();
  const [{ projects, leads }, clients] = await Promise.all([getClientHistory(client.id), getClients()]);
  const chat = whatsapp(client.phone, `Bonjour ${client.name}, `);
  const day = today();
  return (
    <>
      <PageHead title={client.name} sub={client.company || undefined} back={{ href: "/admin/clients", label: "Clients" }}>
        {chat && (
          <a href={chat} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
            <Icon name="chat" className="size-4" /> WhatsApp
          </a>
        )}
        {client.email && (
          <a href={`mailto:${encodeURIComponent(client.email)}`} className="btn btn-ghost btn-sm">
            <Icon name="mail" className="size-4" /> E-mail
          </a>
        )}
        <Sheet label="Modifier" title="Modifier le client" look="btn btn-ghost btn-sm">
          <ClientForm key={[client.name, client.company, client.phone, client.email].join()} client={client} />
        </Sheet>
        <Sheet label="Nouveau projet" title="Nouveau projet" icon="plus">
          <ProjectForm clients={clients} client={client.id} />
        </Sheet>
      </PageHead>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr] xl:items-start">
        <div className="flex flex-col gap-4">
          <dl className={`${PANEL} grid grid-cols-2 gap-6`}>
            <div>
              <dt className="text-sm text-ink/75">Payé</dt>
              <dd className="mt-2 text-[2rem] font-bold leading-none tracking-tight tabular-nums">{euro(client.paid)}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink/75">À payer</dt>
              <dd className="mt-2 text-[2rem] font-bold leading-none tracking-tight tabular-nums">{euro(client.owed)}</dd>
            </div>
          </dl>
          <section className={PANEL}>
            <h2 className="font-semibold">Projets</h2>
            {projects.length ? (
              <ul className="mt-1">
                {projects.map((p) => (
                  <li key={p.id} className={ROW}>
                    <p className="min-w-0">
                      <Link href={`/admin/projets/${p.id}`} className="block truncate text-left font-semibold after:absolute after:inset-0" dir="auto">
                        {p.title}
                      </Link>
                      <span className="block truncate text-sm text-ink/65">
                        {euro(p.price)}
                        {p.monthly ? " par mois" : ""} · depuis le {shortDay(p.start_on)}
                      </span>
                    </p>
                    {p.status !== "done" && p.due_on && p.due_on < day ? <Chip tone="alert">En retard</Chip> : <Chip icon={p.status === "done" ? "check" : undefined}>{PROJECT_STATUS[p.status]}</Chip>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-ink/70">Aucun projet pour l'instant.</p>
            )}
          </section>
          {leads.length > 0 && (
            <section className={PANEL}>
              <h2 className="font-semibold">Demandes</h2>
              <ul className="mt-1">
                {leads.map((l) => (
                  <li key={l.id} className={ROW}>
                    <p className="min-w-0">
                      <Link href={`/admin/demandes/${l.id}`} className="block truncate font-semibold after:absolute after:inset-0">
                        {offerName(l.service, l.package)}
                      </Link>
                      <span className="block text-sm text-ink/65">Reçue {ago(l.created_at)}</span>
                    </p>
                    <LeadChip status={l.status} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <section className={PANEL}>
            <h2 className="mb-4 font-semibold">Fiche</h2>
            <Facts
              items={[
                ["WhatsApp", client.phone || "Pas de numéro"],
                ["E-mail", client.email || "Pas d'e-mail"],
                ["Client depuis", shortDay(dayOf(client.created_at))],
              ]}
            />
          </section>
          <NoteForm on="clients" id={client.id} note={client.note} />
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <ActionButton action={deleteClient} values={{ id: client.id }} confirm="Supprimer pour toujours ?" look={QUIET}>
          Supprimer le client
        </ActionButton>
      </div>
    </>
  );
}
