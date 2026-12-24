import "server-only";
import type { InValue } from "@libsql/client";
import { isLate } from "./agenda";
import { all, one } from "./db";
import { last12Months, today } from "./format";
import type { LeadStatus, ProjectStatus, Service } from "./offers";
import { requireAdmin } from "./session";

/** Everything the admin pages read. Each function checks the session first. */

export type Lead = { id: number; name: string; contact: string; service: Service; package: string; price: number | null; brief: string; locale: string; source: "site" | "admin"; status: LeadStatus; note: string; client_id: number | null; created_at: number; updated_at: number };
export type Client = { id: number; name: string; company: string; email: string; phone: string; note: string; created_at: number };
export type ClientRow = Client & { projects: number; paid: number; owed: number };
export type Project = { id: number; client_id: number; title: string; service: Service; package: string; status: ProjectStatus; price: number; monthly: number; start_on: string; due_on: string | null; note: string; client: string; phone: string; paid: number; owed: number; last_due: string | null };
export type Payment = { id: number; project_id: number; label: string; amount: number; due_on: string; paid_on: string | null; title: string; status: ProjectStatus; delivery: string | null; client: string; client_id: number; phone: string; late: boolean };

const PROJECT = `SELECT p.*, c.name AS client, c.phone,
  (SELECT coalesce(sum(amount), 0) FROM payments WHERE project_id = p.id AND paid_on IS NOT NULL) AS paid,
  (SELECT coalesce(sum(amount), 0) FROM payments WHERE project_id = p.id AND paid_on IS NULL) AS owed,
  (SELECT max(due_on) FROM payments WHERE project_id = p.id) AS last_due
  FROM projects p JOIN clients c ON c.id = p.client_id`;
const PAYMENT = "SELECT y.*, p.title, p.status, p.due_on AS delivery, c.name AS client, c.id AS client_id, c.phone FROM payments y JOIN projects p ON p.id = y.project_id JOIN clients c ON c.id = p.client_id";
const CLIENT = `SELECT c.*,
  (SELECT count(*) FROM projects WHERE client_id = c.id) AS projects,
  (SELECT coalesce(sum(y.amount), 0) FROM payments y JOIN projects p ON p.id = y.project_id WHERE p.client_id = c.id AND y.paid_on IS NOT NULL) AS paid,
  (SELECT coalesce(sum(y.amount), 0) FROM payments y JOIN projects p ON p.id = y.project_id WHERE p.client_id = c.id AND y.paid_on IS NULL) AS owed
  FROM clients c`;

async function payments(rest: string, args: InValue[] = []): Promise<Payment[]> {
  const day = today();
  return (await all<Omit<Payment, "late">>(`${PAYMENT} ${rest}`, args)).map((p) => ({ ...p, late: isLate(p, day) }));
}

/** For LIKE: % and _ typed by the person are plain characters. */
const like = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;

export async function countNewLeads() {
  await requireAdmin();
  return (await one<{ n: number }>("SELECT count(*) AS n FROM leads WHERE status = 'new'"))!.n;
}

export async function getOverview() {
  await requireAdmin();
  const day = today();
  const months = last12Months(day);
  const [active, unpaid, income, waiting, latest, asked] = await Promise.all([
    all<Project>(`${PROJECT} WHERE p.status != 'done' ORDER BY p.due_on IS NULL, p.due_on`),
    getUnpaid(),
    all<{ month: string; total: number }>("SELECT substr(paid_on, 1, 7) AS month, sum(amount) AS total FROM payments WHERE paid_on >= ? GROUP BY month", [`${months[0]}-01`]),
    all<Lead>("SELECT * FROM leads WHERE status IN ('new', 'quoted')"),
    all<Lead>("SELECT * FROM leads ORDER BY created_at DESC LIMIT 5"),
    all<{ service: Service; n: number }>("SELECT service, count(*) AS n FROM leads WHERE created_at >= ? GROUP BY service ORDER BY n DESC", [Date.now() - 90 * 864e5]),
  ]);
  return { day, active, unpaid, waiting, latest, asked, income: months.map((month) => ({ month, total: income.find((i) => i.month === month)?.total ?? 0 })) };
}

export async function getLeads(status: LeadStatus | null, q: string) {
  await requireAdmin();
  const sql = `SELECT * FROM leads WHERE ${status ? "status = ? AND" : ""} (name || ' ' || contact || ' ' || brief) LIKE ? ESCAPE '\\' ORDER BY created_at DESC`;
  return all<Lead>(sql, status ? [status, like(q)] : [like(q)]);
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
  return all<ClientRow>(`${CLIENT} WHERE (c.name || ' ' || c.company || ' ' || c.email || ' ' || c.phone) LIKE ? ESCAPE '\\' ORDER BY c.name COLLATE NOCASE`, [like(q)]);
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

export async function getDevices() {
  const admin = await requireAdmin();
  const rows = await all<{ id: string; device: string; created_at: number }>("SELECT id, device, created_at FROM sessions WHERE admin_id = ? AND expires_at > ? ORDER BY created_at DESC", [admin.id, Date.now()]);
  return rows.map(({ id, ...row }) => ({ ...row, current: id === admin.session }));
}
