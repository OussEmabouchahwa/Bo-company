import { toCsv } from "@/lib/admin/csv";
import { getClients, getLeads, getPaid, getUnpaid } from "@/lib/admin/data";
import { dayOf, today } from "@/lib/admin/format";
import { LEAD_STATUS, SERVICE, offerName } from "@/lib/admin/offers";

const money = (cents: number | null) => (cents === null ? "" : (cents / 100).toFixed(2).replace(".", ","));

/** Each query checks the session: without one the visitor is sent to the login page. */
const TABLES: Record<string, () => Promise<string[][]>> = {
  demandes: async () => [["Reçue le", "Nom", "Contact", "Service", "Formule", "Prix (EUR)", "Étape", "Message", "Note"], ...(await getLeads(null, "")).map((l) => [dayOf(l.created_at), l.name, l.contact, SERVICE[l.service], offerName(l.service, l.package), money(l.price), LEAD_STATUS[l.status], l.brief, l.note])],
  clients: async () => [["Nom", "Entreprise", "E-mail", "Téléphone", "Projets", "Payé (EUR)", "À payer (EUR)", "Note"], ...(await getClients()).map((c) => [c.name, c.company, c.email, c.phone, String(c.projects), money(c.paid), money(c.owed), c.note])],
  paiements: async () => [["Client", "Projet", "Paiement", "Montant (EUR)", "Prévu le", "Payé le"], ...[...(await getUnpaid()), ...(await getPaid())].map((p) => [p.client, p.title, p.label, money(p.amount), p.due_on, p.paid_on ?? ""])],
};

export async function GET(_: Request, { params }: { params: Promise<{ table: string }> }) {
  const { table } = await params;
  if (!Object.hasOwn(TABLES, table)) return new Response("Not found", { status: 404 });
  return new Response(toCsv(await TABLES[table]()), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="bo-studio-${table}-${today()}.csv"`, "Cache-Control": "private, no-store" },
  });
}
