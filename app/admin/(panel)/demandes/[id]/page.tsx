import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import NewProject from "@/components/admin/NewProject";
import NoteForm from "@/components/admin/NoteForm";
import { ActionButton, Sheet, Steps } from "@/components/admin/forms";
import { LeadForm } from "@/components/admin/leads";
import { Facts, Icon, PANEL, PageHead, QUIET } from "@/components/admin/ui";
import { deleteLead, setLeadStatus } from "@/lib/admin/actions";
import { getClients, getLead } from "@/lib/admin/data";
import { ago, euro, readContact, whatsapp } from "@/lib/admin/format";
import { LEAD_STATUS, offerName } from "@/lib/admin/offers";
import { cx } from "@/lib/utils";

export const metadata: Metadata = { title: "Demande" };

/** First words of the answer, in the language the visitor used on the site. */
const HELLO: Record<string, (name: string) => string> = {
  fr: (name) => `Bonjour ${name}, c'est Oussema de BO Studio. Merci pour votre demande.`,
  en: (name) => `Hello ${name}, this is Oussema from BO Studio. Thank you for your request.`,
  es: (name) => `Hola ${name}, soy Oussema de BO Studio. Gracias por tu solicitud.`,
  ar: (name) => `مرحبا ${name}، أنا أسامة من BO Studio. شكرا على طلبك.`,
};
const LANGUAGE: Record<string, string> = { fr: "français", en: "anglais", es: "espagnol", ar: "arabe" };

export default async function LeadPage({ params }: { params: Promise<{ id: string }> }) {
  const lead = await getLead(Number((await params).id) || 0);
  if (!lead) notFound();
  const clients = await getClients();
  const { email, phone } = readContact(lead.contact);
  const hello = (HELLO[lead.locale] ?? HELLO.fr)(lead.name).replace(/ ([,،])/, "$1");
  const chat = whatsapp(phone, hello);
  return (
    <>
      <PageHead title={lead.name || "Sans nom"} sub={`${offerName(lead.service, lead.package)}${lead.price ? ` · ${euro(lead.price)}` : ""} · reçue ${ago(lead.created_at)}`} back={{ href: "/admin/demandes", label: "Demandes" }}>
        <Sheet label="Modifier" title="Modifier la demande" look="btn btn-ghost btn-sm">
          <LeadForm key={lead.updated_at} lead={lead} />
        </Sheet>
        {lead.status !== "won" && <NewProject key={lead.updated_at} clients={clients} lead={lead} label="Créer le projet" look={cx("btn btn-sm", chat || email ? "btn-ghost" : "btn-lime")} />}
        {chat && (
          <a href={chat} target="_blank" rel="noopener noreferrer" className="btn btn-lime btn-sm">
            <Icon name="chat" className="size-4" /> Répondre sur WhatsApp
          </a>
        )}
        {email && (
          <a href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("BO Studio")}&body=${encodeURIComponent(hello)}`} className={cx("btn btn-sm", chat ? "btn-ghost" : "btn-lime")}>
            <Icon name="mail" className="size-4" /> Écrire un e-mail
          </a>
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
        <NoteForm on="leads" id={lead.id} note={lead.note} />
      </div>

      <div className="mt-6 flex justify-end">
        <ActionButton action={deleteLead} values={{ id: lead.id }} confirm="Supprimer pour toujours ?" look={QUIET}>
          Supprimer la demande
        </ActionButton>
      </div>
    </>
  );
}
