import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/NewProject";
import NoteForm from "@/components/admin/NoteForm";
import { ActionButton, Sheet, Steps } from "@/components/admin/forms";
import { LeadForm } from "@/components/admin/leads";
import { QuoteChip, QuoteForm } from "@/components/admin/quotes";
import { Facts, Icon, PANEL, PageHead, QUIET } from "@/components/admin/ui";
import { deleteLead, setLeadStatus } from "@/lib/admin/actions";
import { getClients, getLead } from "@/lib/admin/data";
import { ago, euro, readContact, whatsapp } from "@/lib/admin/format";
import { message } from "@/lib/admin/messages";
import { LEAD_STATUS, offerName } from "@/lib/admin/offers";
import { getLeadQuotes } from "@/lib/admin/quotes";

export const metadata: Metadata = { title: "Demande" };

const LANGUAGE: Record<string, string> = { fr: "français", en: "anglais", es: "espagnol", ar: "arabe" };

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const lead = await getLead(Number((await params).id) || 0);
  if (!lead) notFound();
  const [clients, quotes] = await Promise.all([getClients(), getLeadQuotes(lead.id)]);
  const { email, phone } = readContact(lead.contact);
  const hello = message("hello", lead.locale, { name: lead.name });
  const chat = whatsapp(phone, hello);
  return (
    <>
      <PageHead title={lead.name || "Sans nom"} sub={`${offerName(lead.service, lead.package)}${lead.price ? ` · ${euro(lead.price)}` : ""} · reçue ${ago(lead.created_at)}`} back={{ href: "/admin/demandes", label: "Demandes" }}>
        <Sheet label="Modifier" title="Modifier la demande" look="btn btn-ghost btn-sm">
          <LeadForm key={lead.updated_at} lead={lead} />
        </Sheet>
        {lead.status !== "won" && (
          <Sheet key={`p${lead.updated_at}`} label="Créer le projet" title="Créer le projet" look="btn btn-ghost btn-sm">
            <ProjectForm clients={clients} lead={lead} />
          </Sheet>
        )}
        {chat && (
          <a href={chat} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
            <Icon name="chat" className="size-4" /> Répondre sur WhatsApp
          </a>
        )}
        {email && (
          <a href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("BO Studio")}&body=${encodeURIComponent(hello)}`} className="btn btn-ghost btn-sm">
            <Icon name="mail" className="size-4" /> Écrire un e-mail
          </a>
        )}
        {lead.status !== "won" && (
          <Sheet key={`q${lead.updated_at}`} label="Préparer le devis" title="Préparer le devis" icon="doc">
            <QuoteForm lead={lead} />
          </Sheet>
        )}
      </PageHead>

      <Steps action={setLeadStatus} id={lead.id} steps={LEAD_STATUS} current={lead.status} label="Étape de la demande" />

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.5fr_1fr] xl:items-start">
        <section className={PANEL}>
          <h2 className="font-semibold">Message</h2>
          <p className="mb-7 mt-3 whitespace-pre-wrap text-[1.2rem] leading-relaxed [overflow-wrap:anywhere]" dir="auto">
            {lead.brief || "Pas de message."}
          </p>
          <div className="border-t border-ink/10 pt-5">
            <Facts
              items={[
                ["Contact", lead.contact || "Rien laissé : cherchez son message sur WhatsApp ou par e-mail."],
                ["Langue choisie sur le site", lead.source === "site" && LANGUAGE[lead.locale]],
                ["Origine", lead.source === "site" ? "Formulaire du site" : "Ajoutée à la main"],
                [
                  "Client",
                  lead.client_id && (
                    <Link href={`/admin/clients/${lead.client_id}`} className="-my-2.5 inline-block py-2.5 font-semibold underline underline-offset-4 hover:text-lime">
                      Ouvrir la fiche
                    </Link>
                  ),
                ],
              ]}
            />
          </div>
        </section>
        <div className="flex flex-col gap-4">
          {quotes.length > 0 && (
            <section className={PANEL}>
              <h2 className="font-semibold">Devis</h2>
              <ul className="mt-1">
                {quotes.map((q) => (
                  <li key={q.id} className="relative flex items-center justify-between gap-4 border-b border-ink/10 py-3.5 last:border-0">
                    <p className="min-w-0">
                      <Link href={`/admin/devis/${q.id}`} className="block truncate font-semibold after:absolute after:inset-0">
                        {euro(q.total)}
                      </Link>
                      <span className="block truncate text-sm text-ink/65">{q.number}</span>
                    </p>
                    <QuoteChip state={q.state} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <NoteForm on="leads" id={lead.id} note={lead.note} />
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <ActionButton action={deleteLead} values={{ id: lead.id }} confirm="Supprimer pour toujours ?" look={QUIET}>
          Supprimer la demande
        </ActionButton>
      </div>
    </>
  );
}
