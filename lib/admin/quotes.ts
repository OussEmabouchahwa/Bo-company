import "server-only";
import { all, one } from "./db";
import { dayOf, today } from "./format";
import type { Plan, Service } from "./offers";
import { requireAdmin } from "./session";
import { LOCALES, type Locale } from "@/lib/site";

export type QuoteLine = { label: string; amount: number };
export type QuoteState = "draft" | "sent" | "seen" | "accepted" | "expired";
export type Quote = { id: number; token: string; lead_id: number | null; client_id: number | null; project_id: number | null; name: string; contact: string; locale: Locale; title: string; service: Service; package: string; items: QuoteLine[]; total: number; plan: Plan; days: number | null; valid_on: string; note: string; created_at: number; sent_at: number | null; seen_at: number | null; accepted_at: number | null; state: QuoteState; number: string };

export const QUOTE_STATE: Record<QuoteState, string> = { draft: "Brouillon", sent: "Envoyé", seen: "Ouvert par le client", accepted: "Accepté", expired: "Expiré" };

type Row = Omit<Quote, "items" | "total" | "state" | "number"> & { items: string };

function read(row: Row): Quote {
  const items: QuoteLine[] = JSON.parse(row.items);
  const late = row.valid_on < today();
  return {
    ...row,
    items,
    locale: LOCALES.includes(row.locale) ? row.locale : "fr",
    total: items.reduce((sum, line) => sum + line.amount, 0),
    state: row.accepted_at ? "accepted" : !row.sent_at ? "draft" : late ? "expired" : row.seen_at ? "seen" : "sent",
    number: `D-${dayOf(row.created_at).slice(0, 4)}-${String(row.id).padStart(3, "0")}`,
  };
}

export async function getQuotes() {
  await requireAdmin();
  return (await all<Row>("SELECT * FROM quotes ORDER BY id DESC")).map(read);
}

export async function getQuote(id: number) {
  await requireAdmin();
  const row = await one<Row>("SELECT * FROM quotes WHERE id = ?", [id]);
  return row && read(row);
}

export async function getLeadQuotes(lead: number) {
  await requireAdmin();
  return (await all<Row>("SELECT * FROM quotes WHERE lead_id = ? ORDER BY id DESC", [lead])).map(read);
}

/** For the client, without an account: the long address of the quote is the key. A draft is not shown. */
export async function getSharedQuote(token: string) {
  const row = /^[\w-]{22}$/.test(token) ? await one<Row>("SELECT * FROM quotes WHERE token = ? AND sent_at IS NOT NULL", [token]) : undefined;
  return row && read(row);
}
