"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { schedule } from "./agenda";
import { all, one, transaction, write } from "./db";
import { nextMonth, readContact, today } from "./format";
import { LEAD_STATUSES, PLANS, PROJECT_STATUSES, SERVICES, findOffer, type Plan, type Service } from "./offers";
import { Invalid, cents, day, email, id, pick, text, type State } from "./parse";
import { MIN_PASSWORD, hash, verify } from "./password";
import { closeSession, forgetTries, openSession, requireAdmin, tooMany, visitorIp } from "./session";

/** Hash of nothing: an unknown e-mail takes as long as a wrong password, so the form does not tell which e-mails exist. */
const NOBODY = `${"A".repeat(22)}.${"A".repeat(43)}`;
const WAIT = "Trop d'essais. Réessayez dans 15 minutes.";

export async function login(_: State, fd: FormData): Promise<State> {
  const ip = await visitorIp();
  // the second limit covers someone who changes address at each try
  if ((await tooMany("login", ip, 5, 15)) || (await tooMany("login", "everyone", 60, 15))) return { error: WAIT };
  const password = String(fd.get("password") ?? "").slice(0, 200);
  const admin = await one<{ id: number; password: string }>("SELECT id, password FROM admins WHERE email = ?", [String(fd.get("email") ?? "").trim().toLowerCase()]);
  if (!(await verify(password, admin?.password ?? NOBODY)) || !admin) return { error: "E-mail ou mot de passe incorrect." };
  await forgetTries("login", ip);
  await openSession(admin.id);
  redirect("/admin");
}

export async function logout() {
  await closeSession();
  redirect("/admin/login");
}

/**
 * Wraps every other action: session first, then the work, then fresh pages.
 * The work returns the message to show, or a page to open. A refused value becomes the message under the form.
 */
function guarded(work: (fd: FormData) => Promise<string | { go: string } | void>) {
  return async (_: State, fd: FormData): Promise<State> => {
    await requireAdmin();
    let done;
    try {
      done = await work(fd);
    } catch (e) {
      if (e instanceof Invalid) return { error: e.message };
      throw e;
    }
    revalidatePath("/admin/(panel)", "layout");
    if (typeof done === "object") redirect(done.go);
    return { ok: done ?? "Enregistré" };
  };
}

/** "video:reel", or "creative:" for a made-to-measure job. */
function readOffer(fd: FormData) {
  const [service, name = ""] = text(fd, "offer", 60).split(":");
  const row = findOffer(service, name);
  if (!SERVICES.includes(service as Service) || (name && !row)) throw new Invalid("Choisissez une formule de la liste.");
  return { service, name, price: row ? row.price * 100 : null };
}

/** The private note of a request, a client or a project. */
export const saveNote = guarded(async (fd) => {
  const table = pick(fd, "on", ["leads", "clients", "projects"]);
  await write({ sql: `UPDATE ${table} SET note = ? WHERE id = ?`, args: [text(fd, "note", 4000), id(fd)] });
});

/* ---------- demandes ---------- */

export const saveLead = guarded(async (fd) => {
  const offer = readOffer(fd);
  const now = Date.now();
  const values = [text(fd, "name", 80, "Donnez un nom à la demande."), text(fd, "contact", 120), offer.service, offer.name, cents(fd, "price") ?? offer.price, text(fd, "brief", 4000), now];
  if (fd.get("id")) {
    await write({ sql: "UPDATE leads SET name = ?, contact = ?, service = ?, package = ?, price = ?, brief = ?, updated_at = ? WHERE id = ?", args: [...values, id(fd)] });
    return;
  }
  const [row] = await all<{ id: number }>("INSERT INTO leads (name, contact, service, package, price, brief, updated_at, created_at, note, locale, source, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, '', 'fr', 'admin', 'new') RETURNING id", [...values, now]);
  return { go: `/admin/demandes/${row.id}` };
});

export const setLeadStatus = guarded(async (fd) => {
  await write({ sql: "UPDATE leads SET status = ?, updated_at = ? WHERE id = ?", args: [pick(fd, "status", LEAD_STATUSES), Date.now(), id(fd)] });
});

export const deleteLead = guarded(async (fd) => {
  await write({ sql: "DELETE FROM leads WHERE id = ?", args: [id(fd)] });
  return { go: "/admin/demandes" };
});

/* ---------- clients ---------- */

export const saveClient = guarded(async (fd) => {
  const values = [text(fd, "name", 80, "Donnez un nom au client."), text(fd, "company", 80), email(fd, "email"), text(fd, "phone", 40)];
  if (fd.get("id")) {
    await write({ sql: "UPDATE clients SET name = ?, company = ?, email = ?, phone = ? WHERE id = ?", args: [...values, id(fd)] });
    return;
  }
  const [row] = await all<{ id: number }>("INSERT INTO clients (name, company, email, phone, note, created_at) VALUES (?, ?, ?, ?, '', ?) RETURNING id", [...values, Date.now()]);
  return { go: `/admin/clients/${row.id}` };
});

export const deleteClient = guarded(async (fd) => {
  const client = id(fd);
  if (await one("SELECT 1 FROM projects WHERE client_id = ?", [client])) throw new Invalid("Supprimez d'abord ses projets : l'historique des paiements en dépend.");
  await write({ sql: "UPDATE leads SET client_id = NULL WHERE client_id = ?", args: [client] }, { sql: "DELETE FROM clients WHERE id = ?", args: [client] });
  return { go: "/admin/clients" };
});

async function existingClient(fd: FormData) {
  const client = id(fd, "client");
  if (!(await one("SELECT 1 FROM clients WHERE id = ?", [client]))) throw new Invalid("Ce client n'existe plus. Rechargez la page.");
  return client;
}

/* ---------- projets ---------- */

function readProject(fd: FormData) {
  const offer = readOffer(fd);
  const start = day(fd, "start_on") ?? today();
  const due = day(fd, "due_on");
  if (due && due < start) throw new Invalid("La date de livraison est avant le début du projet.");
  return { title: text(fd, "title", 120, "Donnez un titre au projet."), offer, price: cents(fd, "price") ?? offer.price ?? 0, start, due };
}

/** Creates the client when it is a new one, the project and its payments, and closes the request it comes from. */
export const createProject = guarded(async (fd) => {
  const p = readProject(fd);
  const plan = pick(fd, "plan", Object.keys(PLANS) as Plan[]);
  if (!p.due && p.price && (plan === "half" || plan === "end")) throw new Invalid("Indiquez la date de livraison : le solde est prévu ce jour-là.");
  const lead = fd.get("lead") ? id(fd, "lead") : null;
  const known = fd.get("client") === "new" ? null : await existingClient(fd);
  const name = known ? "" : text(fd, "client_name", 80, "Donnez un nom au nouveau client.");
  const contact = text(fd, "client_contact", 120);
  const note = text(fd, "note", 4000);
  const project = await transaction(async (tx) => {
    const insert = async (sql: string, args: (string | number | null)[]) => Number((await tx.execute({ sql, args })).lastInsertRowid);
    const { email, phone } = readContact(contact);
    const client = known ?? (await insert("INSERT INTO clients (name, company, email, phone, note, created_at) VALUES (?, '', ?, ?, ?, ?)", [name, email, phone, email || phone ? "" : contact, Date.now()]));
    const project = await insert("INSERT INTO projects (client_id, title, service, package, status, price, monthly, start_on, due_on, note) VALUES (?, ?, ?, ?, 'todo', ?, ?, ?, ?, ?)", [client, p.title, p.offer.service, p.offer.name, p.price, Number(plan === "month"), p.start, p.due, note]);
    for (const x of schedule(plan, p.price, p.start, p.due)) await insert("INSERT INTO payments (project_id, label, amount, due_on) VALUES (?, ?, ?, ?)", [project, x.label, x.amount, x.due_on]);
    if (lead) await tx.execute({ sql: "UPDATE leads SET status = 'won', client_id = ?, updated_at = ? WHERE id = ?", args: [client, Date.now(), lead] });
    return project;
  });
  return { go: `/admin/projets/${project}` };
});

/** The payments not paid yet that were planned for the delivery move with it. */
export const saveProject = guarded(async (fd) => {
  const p = readProject(fd);
  const project = id(fd);
  const values = [await existingClient(fd), p.title, p.offer.service, p.offer.name, p.price, Number(fd.get("monthly") === "on"), p.start, p.due, project];
  await write(
    { sql: "UPDATE payments SET due_on = coalesce(?, due_on) WHERE project_id = ? AND paid_on IS NULL AND due_on = (SELECT due_on FROM projects WHERE id = ?)", args: [p.due, project, project] },
    { sql: "UPDATE projects SET client_id = ?, title = ?, service = ?, package = ?, price = ?, monthly = ?, start_on = ?, due_on = ? WHERE id = ?", args: values },
  );
});

export const moveProject = guarded(async (fd) => {
  await write({ sql: "UPDATE projects SET status = ? WHERE id = ?", args: [pick(fd, "status", PROJECT_STATUSES), id(fd)] });
});

export const deleteProject = guarded(async (fd) => {
  const project = id(fd);
  await write({ sql: "DELETE FROM payments WHERE project_id = ?", args: [project] }, { sql: "DELETE FROM projects WHERE id = ?", args: [project] });
  return { go: "/admin/projets" };
});

/* ---------- paiements ---------- */

export const savePayment = guarded(async (fd) => {
  const amount = cents(fd, "amount");
  const due = day(fd, "due_on");
  if (!amount) throw new Invalid("Indiquez un montant.");
  if (!due) throw new Invalid("Indiquez la date prévue.");
  const values = [text(fd, "label", 80, "Donnez un nom au paiement."), amount, due, day(fd, "paid_on")];
  if (fd.get("id")) await write({ sql: "UPDATE payments SET label = ?, amount = ?, due_on = ?, paid_on = ? WHERE id = ?", args: [...values, id(fd)] });
  // a project deleted in another tab adds nothing
  else await write({ sql: "INSERT INTO payments (label, amount, due_on, paid_on, project_id) SELECT ?, ?, ?, ?, id FROM projects WHERE id = ?", args: [...values, id(fd, "project")] });
});

export const markPaid = guarded(async (fd) => {
  await write({ sql: "UPDATE payments SET paid_on = ? WHERE id = ? AND paid_on IS NULL", args: [today(), id(fd)] });
});

export const deletePayment = guarded(async (fd) => {
  await write({ sql: "DELETE FROM payments WHERE id = ?", args: [id(fd)] });
});

/** Next payment of a monthly project, one month after the last one. */
export const addMonth = guarded(async (fd) => {
  const p = await one<{ id: number; price: number; start_on: string; last: string | null }>("SELECT id, price, start_on, (SELECT max(due_on) FROM payments WHERE project_id = projects.id) AS last FROM projects WHERE id = ?", [id(fd)]);
  if (!p) throw new Invalid("Ce projet n'existe plus. Rechargez la page.");
  await write({ sql: "INSERT INTO payments (project_id, label, amount, due_on) VALUES (?, 'Mensualité', ?, ?)", args: [p.id, p.price, p.last ? nextMonth(p.last) : p.start_on] });
});

/* ---------- compte ---------- */

/** An open session is not enough to change how to sign in: the current password is asked again. */
async function confirmPassword(fd: FormData) {
  const admin = await requireAdmin();
  if (await tooMany("password", String(admin.id), 10, 15)) throw new Invalid(WAIT);
  const row = await one<{ password: string }>("SELECT password FROM admins WHERE id = ?", [admin.id]);
  if (!(await verify(String(fd.get("current") ?? "").slice(0, 200), row!.password))) throw new Invalid("Le mot de passe actuel est incorrect.");
  await forgetTries("password", String(admin.id));
  return admin;
}

export const saveAccount = guarded(async (fd) => {
  const name = text(fd, "name", 80, "Indiquez votre nom.");
  const address = email(fd, "email", "Indiquez votre e-mail.");
  const admin = await confirmPassword(fd);
  if (await one("SELECT 1 FROM admins WHERE email = ? AND id != ?", [address, admin.id])) throw new Invalid("Un autre compte utilise déjà cet e-mail.");
  await write({ sql: "UPDATE admins SET name = ?, email = ? WHERE id = ?", args: [name, address, admin.id] });
});

export const changePassword = guarded(async (fd) => {
  const next = String(fd.get("next") ?? "");
  if (next.length < MIN_PASSWORD) throw new Invalid(`Le nouveau mot de passe doit avoir au moins ${MIN_PASSWORD} caractères.`);
  if (next.length > 200) throw new Invalid("Le nouveau mot de passe est trop long : 200 caractères au maximum.");
  if (next !== fd.get("again")) throw new Invalid("Les deux nouveaux mots de passe sont différents.");
  const admin = await confirmPassword(fd);
  await write({ sql: "UPDATE admins SET password = ? WHERE id = ?", args: [await hash(next), admin.id] }, { sql: "DELETE FROM sessions WHERE admin_id = ? AND id != ?", args: [admin.id, admin.session] });
  return "Mot de passe changé. Les autres appareils sont déconnectés.";
});

export const closeOtherSessions = guarded(async () => {
  const admin = await requireAdmin();
  await write({ sql: "DELETE FROM sessions WHERE admin_id = ? AND id != ?", args: [admin.id, admin.session] });
  return "Les autres appareils sont déconnectés.";
});
