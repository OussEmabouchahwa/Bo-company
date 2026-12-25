import { addDays, daysBetween, nextMonth } from "./format.ts";
import type { Plan, Service } from "./offers.ts";

/** Rules of the studio, as plain functions: what waits for an answer, how a price is split, where a project sits on the planning. */

type Due = { due_on: string; paid_on: string | null; status: string; delivery: string | null };
/** `key` names the event once and for all, to remember that it was seen. `at` is when it started. */
export type Task = { key: string; kind: "accepted" | "lead" | "quote" | "delivery" | "payment" | "monthly"; id: number; who: string; what: string; late: boolean; days: number; at: number };
type Input = {
  leads: { id: number; name: string; status: string; created_at: number; updated_at: number }[];
  projects: { id: number; title: string; client: string; due_on: string | null; monthly: number; last_due: string | null }[];
  payments: (Due & { id: number; project_id: number; label: string; title: string; client: string })[];
  accepted: { id: number; name: string; title: string; accepted_at: number }[];
};

/** The site promises a quote within 24 hours. */
const QUOTE_HOURS = 24;
const CHASE_AFTER_DAYS = 5;
const DELIVERY_NOTICE_DAYS = 3;
const DAY = 864e5;

/** A payment planned for the delivery is not late while the work is not delivered: the client owes nothing yet. */
export const isLate = (p: Due, today: string) => !p.paid_on && p.due_on < today && !(p.status !== "done" && p.delivery !== null && p.due_on >= p.delivery);

/** What needs the owner now, the most urgent first. `projects` holds the ones not delivered, `payments` the ones not paid. */
export function tasks({ leads, projects, payments, accepted }: Input, now: number, today: string): Task[] {
  const list: Task[] = [];
  for (const q of accepted) list.push({ key: `accepted:${q.id}`, kind: "accepted", id: q.id, who: q.name, what: `Devis accepté, projet à créer · ${q.title}`, late: false, days: 99, at: q.accepted_at });
  for (const l of leads) {
    const hours = (now - (l.status === "new" ? l.created_at : l.updated_at)) / 36e5;
    const who = l.name || "Sans nom";
    if (l.status === "new") list.push({ key: `lead:${l.id}`, kind: "lead", id: l.id, who, what: hours > QUOTE_HOURS ? "Devis promis sous 24 h, délai dépassé" : "Nouvelle demande, devis à envoyer", late: hours > QUOTE_HOURS, days: Math.floor(hours / 24), at: l.created_at });
    if (l.status === "quoted" && hours > CHASE_AFTER_DAYS * 24) list.push({ key: `quote:${l.id}:${l.updated_at}`, kind: "quote", id: l.id, who, what: `Devis sans réponse depuis ${Math.floor(hours / 24)} jours, à relancer`, late: false, days: 0, at: l.updated_at + CHASE_AFTER_DAYS * DAY });
  }
  for (const p of projects) {
    if (p.due_on && p.due_on <= addDays(today, DELIVERY_NOTICE_DAYS)) {
      const left = daysBetween(today, p.due_on);
      const what = left < 0 ? `Livraison en retard de ${count(-left, "jour")}` : left === 0 ? "À livrer aujourd'hui" : left === 1 ? "À livrer demain" : `À livrer dans ${left} jours`;
      list.push({ key: `delivery:${p.id}:${p.due_on}:${left < 0 ? "late" : "soon"}`, kind: "delivery", id: p.id, who: p.title, what: `${what} · ${p.client}`, late: left < 0, days: -left, at: Date.parse(left < 0 ? p.due_on : addDays(p.due_on, -DELIVERY_NOTICE_DAYS)) });
    }
    if (p.monthly && p.last_due && nextMonth(p.last_due) <= today) list.push({ key: `monthly:${p.id}:${p.last_due}`, kind: "monthly", id: p.id, who: p.title, what: `Mensualité à ajouter · ${p.client}`, late: false, days: 0, at: Date.parse(nextMonth(p.last_due)) });
  }
  for (const p of payments) {
    const days = daysBetween(p.due_on, today);
    if (isLate(p, today)) list.push({ key: `payment:${p.id}:${p.due_on}`, kind: "payment", id: p.project_id, who: p.title, what: `${p.label} en retard de ${count(days, "jour")} · ${p.client}`, late: true, days, at: Date.parse(p.due_on) + DAY });
  }
  // an accepted quote is money waiting: it goes before everything
  return list.sort((a, b) => Number(b.kind === "accepted") - Number(a.kind === "accepted") || Number(b.late) - Number(a.late) || b.days - a.days);
}

export const count = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

/** The payments created with a project. An odd cent goes to the first half, so the total is always the price. */
export function schedule(plan: Plan, price: number, start: string, due: string | null) {
  const end = due ?? start;
  if (!price || plan === "none") return [];
  if (plan === "month") return [{ label: "Mensualité", amount: price, due_on: start }];
  if (plan === "end") return [{ label: "Paiement à la livraison", amount: price, due_on: end }];
  const second = Math.floor(price / 2);
  return [
    { label: "Acompte 50 %", amount: price - second, due_on: start },
    { label: "Solde 50 %", amount: second, due_on: end },
  ];
}

/** Usual steps of a job, written with its project. They follow what the site promises: two rounds of changes, a demo before the balance. */
const ROUNDS = ["1er retour du client", "2e retour du client"];
export const STEPS: Record<Service, string[]> = {
  video: ["Recevoir les rushs", "Dérushage", "Montage", "Sous-titres et musique", ...ROUNDS, "Export et envoi"],
  ai: ["Recevoir les informations", "Écrire les réponses", "Démo au client", "Connexion WhatsApp ou e-mail", "Tests", "Mise en service"],
  web: ["Recevoir textes et images", "Maquette", "Développement", ...ROUNDS, "Mise en ligne"],
  creative: ["Recevoir le brief", "Premières pistes", ...ROUNDS, "Fichiers finaux"],
};

/** Position of a project on a planning that starts on `from` and lasts `days`, in percent. Null when it is outside. */
export function clip(p: { start_on: string; due_on: string }, from: string, days: number, today: string) {
  const at = (day: string) => Math.min(100, Math.max(0, (daysBetween(from, day) / days) * 100));
  const start = at(p.start_on);
  const end = at(addDays(p.due_on, 1));
  const late = p.due_on < today ? at(today) : end;
  if (late <= 0 || start >= 100) return null;
  return { start, width: end - start, late: Math.max(0, late - end) };
}

/** Monday of the week of `day`. */
export const monday = (day: string) => addDays(day, -((new Date(day).getUTCDay() + 6) % 7));
