import { STEPS, schedule } from "../lib/admin/agenda.ts";
import { write } from "../lib/admin/db.ts";
import { addDays, nextMonth, today } from "../lib/admin/format.ts";

/**
 * Made-up data for `npm run demo`. Every business is marked "exemple", numbers start with +216 00 and mails end with
 * example.com, so nobody real can be written to by mistake. Days are counted from today.
 */
const CLIENTS = [
  ["Salma", "Boutique de mode (exemple)", "salma@example.com", "+216 00 000 001"],
  ["Karim", "Cabinet dentaire (exemple)", "", "+216 00 000 002"],
  ["Lucía", "Pastelería (ejemplo)", "lucia@example.com", ""],
  ["Nour", "Salle de sport (exemple)", "", "+216 00 000 004"],
  ["Thomas", "Agence immobilière (exemple)", "thomas@example.com", ""],
  ["Amira", "Podcast (exemple)", "amira@example.com", "+216 00 000 006"],
];

/** client, title, offer, status, price in euros, start, delivery, payments, how many are paid */
type Row = [number, string, string, string, number, number, number | null, "half" | "end" | "month", number];
const PROJECTS: Row[] = [
  [1, "Boutique en ligne", "web:store", "doing", 480, -18, 9, "half", 1],
  [1, "Pack 8 reels", "video:pack8", "doing", 95, -64, null, "month", 2],
  [2, "Assistant WhatsApp du cabinet", "ai:assistant", "review", 180, -9, 2, "half", 1],
  [2, "Suivi de l'assistant", "ai:monitoring", "doing", 18, -40, null, "month", 2],
  [3, "Site vitrine en deux langues", "web:business", "doing", 270, -24, -3, "half", 1],
  [4, "Reel d'ouverture", "video:reel", "review", 15, -2, 1, "end", 0],
  [6, "Podcast, épisode 4", "video:podcast", "todo", 55, 3, 12, "half", 0],
  [5, "Landing page de vente", "web:landing", "todo", 150, 6, 21, "half", 0],
  [6, "Podcast, épisode 3", "video:podcast", "done", 55, -38, -30, "half", 2],
  [4, "Automatisation des relances", "ai:automation", "done", 90, -75, -66, "half", 2],
  [5, "Visite vidéo d'un appartement", "video:youtube", "done", 80, -95, -88, "end", 1],
  [3, "Carte des desserts", "creative:", "done", 60, -128, -120, "end", 1],
  [1, "Affiches de la collection", "creative:", "done", 120, -160, -150, "half", 2],
  [5, "Site de l'agence", "web:business", "done", 320, -200, -180, "half", 2],
  [2, "Reels du cabinet", "video:reel", "done", 45, -232, -225, "end", 1],
  [4, "Application de suivi", "web:app", "done", 400, -300, -262, "half", 2],
];

/** name, contact, offer, hours since it came in, language, status, client, message */
const LEADS: [string, string, string, number, string, string, number | null, string][] = [
  ["أحمد", "+216 00 000 011", "video:pack8", 0.8, "ar", "new", null, "السلام عليكم، عندي مطعم في صفاقس ونحب نعمل 8 ريلز في الشهر مع الترجمة. وقتاش تنجم تبدا؟"],
  ["Yasmine", "+216 00 000 010", "web:landing", 5, "fr", "new", null, "Bonjour, je lance une formation en ligne en janvier. Il me faut une page simple avec le programme, le prix et un bouton WhatsApp."],
  ["Omar", "omar@example.com", "ai:assistant", 31, "fr", "new", null, "Je reçois environ 40 messages par jour sur WhatsApp, toujours les mêmes questions. Est-ce que l'assistant peut répondre en derja ?"],
  ["Emma", "emma@example.com", "web:app", 52, "en", "talking", null, "I need a small app for my yoga classes: schedule, bookings and reminders. Around 60 members."],
  ["Inès", "@ines.exemple", "creative:", 70, "fr", "quoted", null, "Trois affiches pour un festival étudiant, format A3 et story."],
  ["Hugo", "hugo@example.com", "video:youtube", 210, "fr", "quoted", null, "Montage de mes vidéos YouTube, deux par mois, environ 12 minutes chacune."],
  ["Thomas", "thomas@example.com", "web:landing", 290, "fr", "won", 5, "Une page pour vendre un programme neuf, avec les plans et un formulaire."],
  ["Nour", "+216 00 000 004", "video:reel", 330, "fr", "won", 4, "Un reel pour l'ouverture de la salle, j'ai déjà les rushs."],
  ["Pablo", "pablo@example.com", "web:store", 560, "es", "lost", null, "Quiero una tienda para vender camisetas, unos 30 productos."],
  ["Karim", "+216 00 000 002", "ai:assistant", 640, "fr", "won", 2, "Un assistant pour prendre les rendez-vous du cabinet."],
];

/** name, contact, language, title, offer, lines, payments, days, note, hours since sent, opened, accepted (hours ago), request */
const QUOTES: [string, string, string, string, string, [string, number][], string, number, string, number, number | null, number | null, number | null][] = [
  ["Hugo", "hugo@example.com", "fr", "Montage YouTube, deux vidéos", "video:youtube", [["Montage de 2 vidéos, jusqu'à 15 min", 80]], "half", 10, "", 205, null, null, 6],
  ["Inès", "@ines.exemple", "fr", "Affiches du festival", "creative:", [["3 affiches au format A3", 90], ["Versions story", 30]], "half", 6, "Les textes sont à m'envoyer avant le début.", 60, 48, null, 5],
  ["Leïla", "+216 00 000 012", "fr", "8 reels par mois pour le restaurant (exemple)", "video:pack8", [["Pack 8 reels par mois", 95]], "month", 7, "", 26, 20, 2, null],
  ["Nour", "+216 00 000 004", "fr", "Reel d'ouverture", "video:reel", [["1 reel, jusqu'à 60 s", 15]], "end", 3, "", 90, 80, 70, 8],
];

/** Same starting prices as lib/pricing.ts */
const PRICE: Record<string, number> = { "video:pack8": 95, "video:youtube": 40, "video:reel": 15, "ai:assistant": 180, "web:landing": 150, "web:app": 360, "web:store": 480 };

export async function fillDemo() {
  const now = Date.now();
  const day = today();
  const steps: Parameters<typeof write> = ["payments", "steps", "quotes", "leads", "projects", "clients", "sessions", "hits", "seen", "settings", "admins"].map((table) => `DELETE FROM ${table}`);
  CLIENTS.forEach(([name, company, email, phone], i) => steps.push({ sql: "INSERT INTO clients VALUES (?, ?, ?, ?, ?, '', ?)", args: [i + 1, name, company, email, phone, now - 200 * 864e5] }));
  PROJECTS.forEach(([client, title, offer, status, price, start, due, plan, paid], i) => {
    const from = addDays(day, start);
    const to = due === null ? null : addDays(day, due);
    const [service, name] = offer.split(":");
    steps.push({ sql: "INSERT INTO projects VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')", args: [i + 1, client, title, service, name, status, price * 100, Number(plan === "month"), from, to] });
    const payments = schedule(plan, price * 100, from, to);
    // one payment a month until today
    while (plan === "month" && nextMonth(payments.at(-1)!.due_on) <= day) payments.push({ ...payments[0], due_on: nextMonth(payments.at(-1)!.due_on) });
    payments.forEach((p, n) => steps.push({ sql: "INSERT INTO payments (project_id, label, amount, due_on, paid_on) VALUES (?, ?, ?, ?, ?)", args: [i + 1, p.label, p.amount, p.due_on, n < paid ? p.due_on : null] }));
  });
  PROJECTS.forEach(([, , offer, status], i) => {
    const labels = STEPS[offer.split(":")[0] as keyof typeof STEPS];
    const done = { todo: 0, doing: Math.ceil(labels.length / 2), review: labels.length - 2, done: labels.length }[status] ?? 0;
    labels.forEach((label, n) => steps.push({ sql: "INSERT INTO steps (project_id, label, done_at) VALUES (?, ?, ?)", args: [i + 1, label, n < done ? now : null] }));
  });
  for (const [name, contact, offer, hours, locale, status, client, brief] of LEADS) {
    const [service, id] = offer.split(":");
    const at = now - hours * 36e5;
    steps.push({ sql: "INSERT INTO leads (name, contact, service, package, price, brief, locale, source, status, note, client_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'site', ?, '', ?, ?, ?)", args: [name, contact, service, id, offer in PRICE ? PRICE[offer] * 100 : null, brief, locale, status, client, at, at] });
  }
  QUOTES.forEach(([name, contact, locale, title, offer, lines, plan, days, note, sent, opened, accepted, lead], i) => {
    const [service, id] = offer.split(":");
    const ago = (hours: number | null) => (hours === null ? null : now - hours * 36e5);
    // the token says "exemple": these links are not secret
    steps.push({
      sql: "INSERT INTO quotes (name, contact, locale, title, service, package, items, plan, days, valid_on, note, token, lead_id, project_id, created_at, sent_at, seen_at, accepted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      args: [name, contact, locale, title, service, id, JSON.stringify(lines.map(([label, euros]) => ({ label, amount: euros * 100 }))), plan, days, addDays(day, 9), note, `exemple-de-devis-no-${i + 1}0`, lead, lead === 8 ? 6 : null, ago(sent + 1), ago(sent), ago(opened), ago(accepted)],
    });
  });
  steps.push({ sql: "INSERT INTO settings (key, value) VALUES ('goal', '50000')" });
  await write(...steps);
}
