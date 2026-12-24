import { saveClient } from "@/lib/admin/actions";
import type { Client } from "@/lib/admin/data";
import { Form } from "./forms";
import { Field } from "./ui";

/** Same fields to add a client and to correct one. */
export default function ClientForm({ client }: { client?: Client }) {
  return (
    <Form action={saveClient} submit={client ? "Enregistrer" : "Ajouter le client"}>
      {client && <input type="hidden" name="id" value={client.id} />}
      <Field label="Nom" name="name" required maxLength={80} defaultValue={client?.name} autoComplete="off" dir="auto" />
      <Field label="Entreprise" name="company" maxLength={80} defaultValue={client?.company} autoComplete="off" dir="auto" />
      <Field label="Numéro WhatsApp" name="phone" type="tel" maxLength={40} defaultValue={client?.phone} autoComplete="off" placeholder="+216 00 000 000" />
      <Field label="E-mail" name="email" type="email" maxLength={200} defaultValue={client?.email} autoComplete="off" />
    </Form>
  );
}
