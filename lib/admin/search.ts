import "server-only";
import type { IconName } from "@/components/admin/ui";
import { all } from "./db";
import { euro, fold, matches, shortDay } from "./format";
import { LEAD_STATUS, PROJECT_STATUS, offerName, type LeadStatus, type ProjectStatus } from "./offers";
import { requireAdmin } from "./session";

export type Found = { group: string; title: string; sub: string; href: string; icon: IconName };

const EACH = 5;

/**
 * Looks for the words in clients, projects, requests, quotes and payments.
 * shortcut: compares in memory to ignore accents and spaces in numbers, fine up to a few thousand rows.
 */
export async function search(query: string): Promise<Found[]> {
  await requireAdmin();
  const [clients, projects, leads, quotes, payments] = await Promise.all([
    all<{ id: number; name: string; company: string; email: string; phone: string }>("SELECT id, name, company, email, phone FROM clients ORDER BY id DESC"),
    all<{ id: number; title: string; status: ProjectStatus; client: string; company: string }>("SELECT p.id, p.title, p.status, c.name AS client, c.company FROM projects p JOIN clients c ON c.id = p.client_id ORDER BY p.status = 'done', p.id DESC"),
    all<{ id: number; name: string; contact: string; brief: string; service: string; package: string; status: LeadStatus }>("SELECT id, name, contact, brief, service, package, status FROM leads ORDER BY id DESC"),
    all<{ id: number; name: string; title: string; accepted_at: number | null; sent_at: number | null }>("SELECT id, name, title, accepted_at, sent_at FROM quotes ORDER BY id DESC"),
    all<{ project_id: number; label: string; amount: number; due_on: string; paid_on: string | null; title: string; client: string }>("SELECT y.project_id, y.label, y.amount, y.due_on, y.paid_on, p.title, c.name AS client FROM payments y JOIN projects p ON p.id = y.project_id JOIN clients c ON c.id = p.client_id ORDER BY y.paid_on IS NOT NULL, y.due_on DESC"),
  ]);
  // names that begin with the words come first, the first text of each row is its name
  const start = fold(query);
  const rank = (name: string) => (fold(name).startsWith(start) ? 0 : fold(name).includes(start) ? 1 : 2);
  const pick = <T>(rows: T[], texts: (row: T) => string[], found: (row: T) => Found) =>
    rows
      .filter((row) => matches(query, ...texts(row)))
      .sort((a, b) => rank(texts(a)[0]) - rank(texts(b)[0]))
      .slice(0, EACH)
      .map(found);
  return [
    ...pick(clients, (c) => [c.name, c.company, c.email, c.phone], (c) => ({ group: "Clients", title: c.name, sub: [c.company, c.phone || c.email].filter(Boolean).join(" · "), href: `/admin/clients/${c.id}`, icon: "people" })),
    ...pick(projects, (p) => [p.title, p.client, p.company], (p) => ({ group: "Projets", title: p.title, sub: `${p.client} · ${PROJECT_STATUS[p.status]}`, href: `/admin/projets/${p.id}`, icon: "board" })),
    ...pick(leads, (l) => [l.name, l.contact, l.brief, offerName(l.service, l.package)], (l) => ({ group: "Demandes", title: l.name || "Sans nom", sub: `${offerName(l.service, l.package)} · ${LEAD_STATUS[l.status]}`, href: `/admin/demandes/${l.id}`, icon: "inbox" })),
    ...pick(quotes, (q) => [q.name, q.title], (q) => ({ group: "Devis", title: q.title, sub: `${q.name} · ${q.accepted_at ? "Accepté" : q.sent_at ? "Envoyé" : "Brouillon"}`, href: `/admin/devis/${q.id}`, icon: "doc" })),
    ...pick(payments, (y) => [y.client, y.label, y.title, String(y.amount / 100)], (y) => ({ group: "Paiements", title: `${y.label} · ${euro(y.amount)}`, sub: `${y.title}, ${y.client} · ${y.paid_on ? `payé le ${shortDay(y.paid_on)}` : `prévu le ${shortDay(y.due_on)}`}`, href: `/admin/projets/${y.project_id}`, icon: "money" })),
  ];
}
