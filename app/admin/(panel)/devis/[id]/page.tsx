import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/QuoteAnswer";
import QuoteSheet from "@/components/QuoteSheet";
import { ProjectForm } from "@/components/admin/NewProject";
import SendQuote from "@/components/admin/SendQuote";
import { ActionButton, Sheet } from "@/components/admin/forms";
import { QuoteChip, QuoteForm } from "@/components/admin/quotes";
import { Facts, Icon, PANEL, PageHead, QUIET } from "@/components/admin/ui";
import { getClients } from "@/lib/admin/data";
import { ago, euro, readContact, whatsapp } from "@/lib/admin/format";
import { message } from "@/lib/admin/messages";
import { deleteQuote } from "@/lib/admin/quote-actions";
import { getQuote } from "@/lib/admin/quotes";

export const metadata: Metadata = { title: "Devis" };

export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const quote = await getQuote(Number((await params).id) || 0);
  if (!quote) notFound();
  const [clients, h] = await Promise.all([getClients(), headers()]);
  const host = h.get("host") ?? "";
  const link = `${h.get("x-forwarded-proto") ?? "http"}://${host}/devis/${quote.token}`;
  // a link to this computer would open nothing on the phone of the client
  const local = /^(localhost|127\.|192\.168\.|10\.)/.test(host);
  const { email, phone } = readContact(quote.contact);
  const text = message("quote", quote.locale, { name: quote.name, title: quote.title, amount: quote.total, link: local ? "" : link });
  const open = quote.state !== "accepted";
  return (
    <>
      <PageHead title={quote.title} sub={`${quote.number} · ${quote.name} · ${euro(quote.total)}`} back={{ href: "/admin/devis", label: "Devis" }}>
        {open ? (
          <>
            <Sheet label="Modifier" title="Modifier le devis" look="btn btn-ghost btn-sm">
              <QuoteForm key={JSON.stringify([quote.title, quote.name, quote.contact, quote.locale, quote.items, quote.plan, quote.days, quote.valid_on, quote.note, quote.service, quote.package])} quote={quote} />
            </Sheet>
            <SendQuote id={quote.id} link={link} chat={whatsapp(phone, text)} mail={email ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(`BO Studio · ${quote.number}`)}&body=${encodeURIComponent(text)}` : null} />
          </>
        ) : quote.project_id ? (
          <Link href={`/admin/projets/${quote.project_id}`} className="btn btn-lime btn-sm">
            Ouvrir le projet <Icon name="next" className="size-4" />
          </Link>
        ) : (
          <Sheet label="Créer le projet" title="Créer le projet" icon="plus">
            <ProjectForm clients={clients} quote={quote} />
          </Sheet>
        )}
      </PageHead>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.7fr_1fr] xl:items-start">
        <QuoteSheet quote={quote} />
        <div className="flex flex-col gap-4">
          <section className={PANEL}>
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 className="font-semibold">Suivi</h2>
              <QuoteChip state={quote.state} />
            </div>
            <Facts
              items={[
                ["Créé", ago(quote.created_at)],
                ["Envoyé", quote.sent_at ? ago(quote.sent_at) : "Pas encore"],
                ["Ouvert par le client", quote.seen_at ? ago(quote.seen_at) : "Pas encore"],
                ["Accepté", quote.accepted_at ? ago(quote.accepted_at) : "Pas encore"],
              ]}
            />
            {quote.lead_id && (
              <Link href={`/admin/demandes/${quote.lead_id}`} className="mt-5 inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:text-lime">
                Voir la demande
              </Link>
            )}
          </section>
          {open && (
            <section className={PANEL}>
              <h2 className="font-semibold">Ce que le client voit</h2>
              <p className="mt-2 text-ink/75">{quote.sent_at ? "La page à gauche, dans sa langue, avec un bouton pour accepter. Vous êtes prévenu dès qu'il répond." : "Rien pour l'instant. Le lien s'ouvre quand vous l'envoyez ou le copiez."}</p>
              {local && <p className="mt-3 flex items-start gap-2 text-sm"><Icon name="alert" className="mt-0.5 size-4" /> Le site n'est pas en ligne : le message part sans le lien, qui ne marche que sur votre ordinateur.</p>}
            </section>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <PrintButton label="Imprimer ou PDF" look={QUIET} />
            <ActionButton action={deleteQuote} values={{ id: quote.id }} confirm="Supprimer pour toujours ?" look={QUIET}>
              Supprimer le devis
            </ActionButton>
          </div>
        </div>
      </div>
    </>
  );
}
