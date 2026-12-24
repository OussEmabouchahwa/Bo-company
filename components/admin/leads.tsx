import { saveLead } from "@/lib/admin/actions";
import type { Lead } from "@/lib/admin/data";
import { LEAD_STATUS, type LeadStatus } from "@/lib/admin/offers";
import { Form, Sheet } from "./forms";
import { Area, Chip, Field, Money, OfferSelect } from "./ui";

export function LeadChip({ status }: { status: LeadStatus }) {
  return (
    <Chip tone={status === "new" ? "lime" : "plain"} icon={status === "won" ? "check" : undefined}>
      {LEAD_STATUS[status]}
    </Chip>
  );
}

/** Same fields to add a request received elsewhere and to correct an existing one. */
export function LeadForm({ lead }: { lead?: Lead }) {
  return (
    <Form action={saveLead} submit={lead ? "Enregistrer" : "Ajouter la demande"}>
      {lead && <input type="hidden" name="id" value={lead.id} />}
      <Field label="Nom" name="name" required maxLength={80} defaultValue={lead?.name} autoComplete="off" dir="auto" />
      <Field label="Contact" name="contact" maxLength={120} defaultValue={lead?.contact} autoComplete="off" hint="Numéro WhatsApp, e-mail ou compte Instagram" />
      <OfferSelect defaultValue={lead && `${lead.service}:${lead.package}`} />
      <Money label="Prix en euros" name="price" defaultValue={lead?.price ? lead.price / 100 : ""} hint="Vide : le prix affiché sur le site" />
      <Area label="Message du client" name="brief" maxLength={4000} rows={4} defaultValue={lead?.brief} />
    </Form>
  );
}

export const NewLead = ({ look }: { look?: string }) => (
  <Sheet label="Nouvelle demande" title="Nouvelle demande" icon="plus" look={look}>
    <LeadForm />
  </Sheet>
);
