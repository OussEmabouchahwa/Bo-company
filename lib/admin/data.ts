import "server-only";
import type { InValue } from "@libsql/client";
import { cache } from "react";
import { isLate, tasks, type Task } from "./agenda";
import { all, one } from "./db";
import { addDays, last12Months, matches, today } from "./format";
import type { LeadStatus, ProjectStatus, Service } from "./offers";
import { requireAdmin } from "./session";

/** Everything the admin pages read. Each function checks the session first. */

export type Lead = { id: number; name: string; contact: string; service: Service; package: string; price: number | null; brief: string; locale: string; source: "site" | "admin"; status: LeadStatus; note: string; client_id: number | null; created_at: number; updated_at: number };
export type Client = { id: number; name: string; company: string; email: string; phone: string; note: string; created_at: number };
export type ClientRow = Client & { projects: number; paid: number; owed: number };
export type Project = { id: number; client_id: number; title: string; service: Service; package: string; status: ProjectStatus; price: number; monthly: number; start_on: string; due_on: string | null; note: string; client: string; phone: string; email: string; locale: string; steps: number; steps_done: number; paid: number; owed: number; last_due: string | null };
export type Step = { id: number; label: string; done_at: number | null };
export type Payment = { id: number; project_id: number; label: string; amount: number; due_on: string; paid_on: string | null; title: string; status: ProjectStatus; delivery: string | null; client: string; client_id: number; phone: string; locale: string; late: boolean };

const LOCALE = "coalesce((SELECT locale FROM quotes WHERE client_id = c.id ORDER BY id DESC LIMIT 1), (SELECT locale FROM leads WHERE client_id = c.id ORDER BY id DESC LIMIT 1), 'fr') AS locale";
const PROJECT = `SELECT p.*, c.name AS client, c.phone, c.email, ${LOCALE},
  (SELECT count(*) FROM steps WHERE project_id = p.id) AS steps,
  (SELECT count(*) FROM steps WHERE project_id = p.id AND done_at IS NOT NULL) AS steps_done,
  (SELECT coalesce(sum(amount), 0) FROM payments WHERE project_id = p.id AND paid_on IS NOT NULL) AS paid,
  (SELECT coalesce(sum(amount), 0) FROM payments WHERE project_id = p.id AND paid_on IS NULL) AS owed,
  (SELECT max(due_on) FROM payments WHERE project_id = p.id) AS last_due
  FROM projects p JOIN clients c ON c.id = p.client_id`;
const PAYMENT = `SELECT y.*, p.title, p.status, p.due_on AS delivery, c.name AS client, c.id AS client_id, c.phone, ${LOCALE} FROM payments y JOIN projects p ON p.id = y.project_id JOIN clients c ON c.id = p.client_id`;
const CLIENT = `SELECT c.*,
  (SELECT count(*) FROM projects WHERE client_id = c.id) AS projects,
  (SELECT coalesce(sum(y.amount), 0) FROM payments y JOIN projects p ON p.id = y.project_id WHERE p.client_id = c.id AND y.paid_on IS NOT NULL) AS paid,
  (SELECT coalesce(sum(y.amount), 0) FROM payments y JOIN projects p ON p.id = y.project_id WHERE p.client_id = c.id AND y.paid_on IS NULL) AS owed
  FROM clients c`;

async function payments(rest: string, args: InValue[] = []): Promise<Payment[]> {
  const day = today();
  return (await all<Omit<Payment, "late">>(`${PAYMENT} ${rest}`, args)).map((p) => ({ ...p, late: isLate(p, day) }));
}

/** Everything that waits for the owner, with what was already seen. Read once per request: the menu, the bell and the home page share it. */
export const getAgenda = cache(async () => {
  await requireAdmin();
  const day = today();
  const [active, unpaid, waiting, accepted, seen] = await Promise.all([
    all<Project>(`${PROJECT} WHERE p.status != 'done' ORDER BY p.due_on IS NULL, p.due_on`),
    getUnpaid(),
    all<Lead>("SELECT * FROM leads WHERE status IN ('new', 'quoted') AND id NOT IN (SELECT lead_id FROM quotes WHERE accepted_at IS NOT NULL AND lead_id IS NOT NULL)"),
    all<{ id: number; name: string; title: string; accepted_at: number }>("SELECT id, name, title, accepted_at FROM quotes WHERE accepted_at IS NOT NULL AND project_id IS NULL"),
    all<{ key: string }>("SELECT key FROM seen"),
  ]);
  const known = new Set(seen.map((s) => s.key));
  const todo = tasks({ leads: waiting, projects: active, payments: unpaid, accepted }, Date.now(), day);
  return { day, active, unpaid, fresh: waiting.filter((l) => l.status === "new"), accepted, todo, notices: todo.map((t) => ({ ...t, seen: known.has(t.key) })).sort((a, b) => b.at - a.at) };
});
export type Notice = Task & { seen: boolean };

/** Owner's own figures, such as the goal of the month in cents. */
export async function getSetting(key: "goal") {
  await requireAdmin();
  return Number((await one<{ value: string }>("SELECT value FROM settings WHERE key = ?", [key]))?.value ?? 0);
}

export async function getOverview() {
  await requireAdmin();
  const day = today();
  const months = last12Months(day);
  const [agenda, income, latest, asked] = await Promise.all([
    getAgenda(),
    all<{ month: string; total: number }>("SELECT substr(paid_on, 1, 7) AS month, sum(amount) AS total FROM payments WHERE paid_on >= ? GROUP BY month", [`${months[0]}-01`]),
    all<Lead>("SELECT * FROM leads ORDER BY created_at DESC LIMIT 5"),
    all<{ service: Service; n: number }>("SELECT service, count(*) AS n FROM leads WHERE created_at >= ? GROUP BY service ORDER BY n DESC", [Date.now() - 90 * 864e5]),
  ]);
  return { ...agenda, latest, asked, income: months.map((month) => ({ month, total: income.find((i) => i.month === month)?.total ?? 0 })) };
}

export async function getLeads(status: LeadStatus | null, q: string) {
  await requireAdmin();
  const leads = await all<Lead>(`SELECT * FROM leads ${status ? "WHERE status = ?" : ""} ORDER BY created_at DESC`, status ? [status] : []);
  return q ? leads.filter((l) => matches(q, l.name, l.contact, l.brief)) : leads;
}

export async function countLeads() {
  await requireAdmin();
  const rows = await all<{ status: LeadStatus; n: number }>("SELECT status, count(*) AS n FROM leads GROUP BY status");
  return Object.fromEntries(rows.map((r) => [r.status, r.n])) as Partial<Record<LeadStatus, number>>;
}

export async function getLead(id: number) {
  await requireAdmin();
  return one<Lead>("SELECT * FROM leads WHERE id = ?", [id]);
}

export async function getClients(q = "") {
  await requireAdmin();
  const clients = await all<ClientRow>(`${CLIENT} ORDER BY c.name COLLATE NOCASE`);
  return q ? clients.filter((c) => matches(q, c.name, c.company, c.email, c.phone)) : clients;
}

export async function getClient(id: number) {
  await requireAdmin();
  return one<ClientRow>(`${CLIENT} WHERE c.id = ?`, [id]);
}

export async function getClientHistory(id: number) {
  await requireAdmin();
  const [projects, leads] = await Promise.all([
    all<Project>(`${PROJECT} WHERE p.client_id = ? ORDER BY p.start_on DESC`, [id]), //
    all<Lead>("SELECT * FROM leads WHERE client_id = ? ORDER BY created_at DESC", [id]),
  ]);
  return { projects, leads };
}

export async function getProjects(service: Service | null) {
  await requireAdmin();
  return all<Project>(`${PROJECT} ${service ? "WHERE p.service = ?" : ""} ORDER BY p.due_on IS NULL, p.due_on`, service ? [service] : []);
}

export async function getProject(id: number) {
  await requireAdmin();
  return one<Project>(`${PROJECT} WHERE p.id = ?`, [id]);
}

export async function getProjectPayments(id: number) {
  await requireAdmin();
  return payments("WHERE y.project_id = ? ORDER BY y.due_on, y.id", [id]);
}

export async function getSteps(project: number) {
  await requireAdmin();
  return all<Step>("SELECT id, label, done_at FROM steps WHERE project_id = ? ORDER BY id", [project]);
}

export async function getUnpaid() {
  await requireAdmin();
  return payments("WHERE y.paid_on IS NULL ORDER BY y.due_on, y.id");
}

export async function getPaid() {
  await requireAdmin();
  return payments("WHERE y.paid_on IS NOT NULL ORDER BY y.paid_on DESC, y.id DESC");
}

/** Money received this month and this year. */
export async function getReceived() {
  await requireAdmin();
  const day = today();
  const sql = `SELECT
    coalesce(sum(CASE WHEN substr(paid_on, 1, 7) = ? THEN amount END), 0) AS month,
    coalesce(sum(CASE WHEN substr(paid_on, 1, 4) = ? THEN amount END), 0) AS year FROM payments`;
  return (await one<{ month: number; year: number }>(sql, [day.slice(0, 7), day.slice(0, 4)]))!;
}

/** Results of the last `days` days, next to those of the same time before. */
export async function getFigures(days: number) {
  await requireAdmin();
  const day = today();
  const [from, before] = [addDays(day, 1 - days), addDays(day, 1 - 2 * days)];
  const [now, then] = [Date.parse(from), Date.parse(before)];
  const paid = "FROM payments y JOIN projects p ON p.id = y.project_id JOIN clients c ON c.id = p.client_id WHERE y.paid_on >= ?";
  const [income, leads, services, clients, projects] = await Promise.all([
    one<{ now: number; earlier: number }>("SELECT coalesce(sum(CASE WHEN paid_on >= ? THEN amount END), 0) AS now, coalesce(sum(CASE WHEN paid_on < ? THEN amount END), 0) AS earlier FROM payments WHERE paid_on >= ?", [from, from, before]),
    all<{ created_at: number; status: LeadStatus; locale: string; source: string; quoted: number }>("SELECT created_at, status, locale, source, EXISTS (SELECT 1 FROM quotes WHERE lead_id = leads.id AND sent_at IS NOT NULL) AS quoted FROM leads WHERE created_at >= ?", [then]),
    all<{ service: Service; total: number }>(`SELECT p.service, sum(y.amount) AS total ${paid} GROUP BY p.service ORDER BY total DESC`, [from]),
    all<{ id: number; name: string; total: number }>(`SELECT c.id, c.name, sum(y.amount) AS total ${paid} GROUP BY c.id ORDER BY total DESC LIMIT 5`, [from]),
    one<{ n: number; average: number | null }>("SELECT count(*) AS n, avg(price) AS average FROM projects WHERE start_on >= ?", [from]),
  ]);
  const recent = leads.filter((l) => l.created_at >= now);
  return { income: income!, received: recent.length, receivedBefore: leads.length - recent.length, quoted: recent.filter((l) => l.quoted || l.status === "quoted" || l.status === "won").length, won: recent.filter((l) => l.status === "won").length, languages: recent.filter((l) => l.source === "site").map((l) => l.locale), services, clients, projects: projects! };
}

export async function getDevices() {
  const admin = await requireAdmin();
  const rows = await all<{ id: string; device: string; created_at: number }>("SELECT id, device, created_at FROM sessions WHERE admin_id = ? AND expires_at > ? ORDER BY created_at DESC", [admin.id, Date.now()]);
  return rows.map(({ id, ...row }) => ({ ...row, current: id === admin.session }));
}
