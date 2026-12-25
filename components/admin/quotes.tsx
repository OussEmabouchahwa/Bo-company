import type { Lead } from "@/lib/admin/data";
import { addDays, today } from "@/lib/admin/format";
import { PLANS, findOffer, offerName } from "@/lib/admin/offers";
import { saveQuote } from "@/lib/admin/quote-actions";
import { QUOTE_STATE, type Quote, type QuoteState } from "@/lib/admin/quotes";
import Lines from "./Lines";
import { Form } from "./forms";
import { Area, Chip, Field, OfferSelect, Select } from "./ui";

const LANGUAGES = { fr: "Français", en: "Anglais", es: "Espagnol", ar: "Arabe" };
/** Days shown on the site for each package, see pricing.delivery in content/fr.ts */
const DAYS = { "48h": 2, "3-7d": 7, "1w": 7, quote: "" };

export function QuoteChip({ state }: { state: QuoteState }) {
  return (
    <Chip tone={state === "accepted" ? "lime" : state === "expired" ? "alert" : "plain"} icon={state === "accepted" ? "check" : undefined}>
      {QUOTE_STATE[state]}
    </Chip>
  );
}

/** Same fields for a new quote, one made from a request, and a correction. */
export function QuoteForm({ quote, lead }: { quote?: Quote; lead?: Lead }) {
  const offer = lead && findOffer(lead.service, lead.package);
  const from = quote ?? lead;
  return (
    <Form action={saveQuote} submit={quote ? "Enregistrer" : "Préparer le devis"}>
      {quote && <input type="hidden" name="id" value={quote.id} />}
      {lead && <input type="hidden" name="lead" value={lead.id} />}
      <div className="grid grid-cols-2 gap-4">
        <Field label="Client" name="name" required maxLength={80} defaultValue={from?.name} autoComplete="off" dir="auto" />
        <Select label="Langue du devis" name="locale" defaultValue={from?.locale ?? "fr"}>
          {Object.entries(LANGUAGES).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </Select>
      </div>
      <Field label="Contact" name="contact" maxLength={120} defaultValue={from?.contact} autoComplete="off" hint="Numéro WhatsApp ou e-mail, pour l'envoyer" />
      <Field label="Titre" name="title" required maxLength={120} defaultValue={quote?.title ?? (lead && offerName(lead.service, lead.package))} autoComplete="off" dir="auto" placeholder="Site vitrine du café" />
      <OfferSelect defaultValue={from && `${from.service}:${from.package}`} />
      <Lines first={quote?.items ?? (lead ? [{ label: offerName(lead.service, lead.package), amount: lead.price ?? 0 }] : [])} />
      <Select label="Paiement" name="plan" defaultValue={quote?.plan ?? (offer?.monthly ? "month" : "half")}>
        {Object.entries(PLANS)
          .filter(([value]) => value !== "none")
          .map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
      </Select>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Délai, en jours" name="days" inputMode="numeric" maxLength={3} defaultValue={quote ? (quote.days ?? "") : offer?.delivery ? DAYS[offer.delivery] : ""} autoComplete="off" placeholder="7" />
        <Field label="Valable jusqu'au" name="valid_on" type="date" defaultValue={quote?.valid_on ?? addDays(today(), 15)} />
      </div>
      <Area label="Mot pour le client" name="note" maxLength={2000} defaultValue={quote?.note} hint="Il le lit sur le devis." />
    </Form>
  );
}
