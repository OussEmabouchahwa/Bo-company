import { createProject } from "@/lib/admin/actions";
import type { Client, Lead } from "@/lib/admin/data";
import { readContact, today } from "@/lib/admin/format";
import { PLANS, findOffer, offerName } from "@/lib/admin/offers";
import { Form, Sheet } from "./forms";
import { Area, Field, Money, OfferSelect, Select } from "./ui";

/** Creates a project with its payments. From a request, everything already known is filled in. */
export default function NewProject({ clients, lead, client, label = "Nouveau projet", look }: { clients: Client[]; lead?: Lead; client?: number; label?: string; look?: string }) {
  const { email, phone } = readContact(lead?.contact ?? "");
  const digits = (value: string) => value.replace(/\D/g, "").slice(-8);
  // someone who already ordered keeps the same record
  const known = client ?? lead?.client_id ?? clients.find((c) => (email && c.email === email) || (phone && digits(c.phone) === digits(phone)))?.id;
  const monthly = lead && findOffer(lead.service, lead.package)?.monthly;
  return (
    <Sheet label={label} title={lead ? "Créer le projet" : "Nouveau projet"} icon="plus" look={look}>
      <Form action={createProject} submit="Créer le projet">
        {lead && <input type="hidden" name="lead" value={lead.id} />}
        <Field label="Titre" name="title" required maxLength={120} defaultValue={lead && offerName(lead.service, lead.package)} autoComplete="off" placeholder="Site vitrine du café" />
        <div className="group/client flex flex-col gap-5">
          <Select label="Client" name="client" defaultValue={known ?? "new"}>
            <option value="new">Nouveau client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.company && `, ${c.company}`}
              </option>
            ))}
          </Select>
          {/* only asked for a new client */}
          <div className="hidden flex-col gap-5 rounded-2xl p-4 ring-1 ring-ink/15 group-has-[option[value=new]:checked]/client:flex">
            <Field label="Nom du client" name="client_name" maxLength={80} defaultValue={lead?.name} autoComplete="off" dir="auto" />
            <Field label="Contact du client" name="client_contact" maxLength={120} defaultValue={lead?.contact} autoComplete="off" hint="Numéro WhatsApp ou e-mail" />
          </div>
        </div>
        <OfferSelect defaultValue={lead && `${lead.service}:${lead.package}`} />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Début" name="start_on" type="date" required defaultValue={today()} />
          <Field label="Livraison" name="due_on" type="date" />
        </div>
        <Money label="Prix en euros" name="price" defaultValue={lead?.price ? lead.price / 100 : ""} hint="Vide : le prix affiché sur le site" />
        <Select label="Paiements" name="plan" defaultValue={monthly ? "month" : "half"} hint="Ils sont créés avec le projet, vous pouvez les changer après.">
          {Object.entries(PLANS).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </Select>
        <Area label="Note" name="note" maxLength={4000} defaultValue={lead?.brief} />
      </Form>
    </Sheet>
  );
}
