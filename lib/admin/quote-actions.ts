"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { all, one, write } from "./db";
import { addDays, today } from "./format";
import { guarded, readOffer } from "./guarded";
import { PLANS, type Plan } from "./offers";
import { Invalid, amount, day, id, pick, text } from "./parse";
import { getSharedQuote } from "./quotes";
import { requireAdmin, tooMany, visitorIp } from "./session";
import { LOCALES } from "@/lib/site";

const MAX_LINES = 12;
const VALID_DAYS = 15;

function readLines(fd: FormData) {
  const labels = fd.getAll("line_label").map((l) => String(l).trim());
  const amounts = fd.getAll("line_amount").map((a) => amount(String(a)));
  const lines = labels.map((label, i) => ({ label, amount: amounts[i] ?? 0 })).filter((l) => l.label || l.amount);
  if (!lines.length || lines.length > MAX_LINES) throw new Invalid("Écrivez au moins une ligne avec son prix.");
  if (lines.some((l) => !l.label || l.label.length > 160)) throw new Invalid("Chaque ligne a besoin d'un nom, de 160 caractères au maximum.");
  if (!lines.some((l) => l.amount)) throw new Invalid("Indiquez au moins un prix.");
  return JSON.stringify(lines);
}

export const saveQuote = guarded(async (fd) => {
  const offer = readOffer(fd);
  const days = text(fd, "days", 3);
  if (days && !/^\d+$/.test(days)) throw new Invalid("Le délai est un nombre de jours, par exemple 7.");
  const values = [text(fd, "name", 80, "Donnez le nom du client."), text(fd, "contact", 120), pick(fd, "locale", LOCALES), text(fd, "title", 120, "Donnez un titre au devis."), offer.service, offer.name, readLines(fd), pick(fd, "plan", Object.keys(PLANS) as Plan[]), days ? Number(days) : null, day(fd, "valid_on") ?? addDays(today(), VALID_DAYS), text(fd, "note", 2000)];
  if (fd.get("id")) {
    const quote = id(fd);
    if (await one("SELECT 1 FROM quotes WHERE id = ? AND accepted_at IS NOT NULL", [quote])) throw new Invalid("Le client a accepté ce devis : il ne change plus. Faites-en un nouveau.");
    await write({ sql: "UPDATE quotes SET name = ?, contact = ?, locale = ?, title = ?, service = ?, package = ?, items = ?, plan = ?, days = ?, valid_on = ?, note = ? WHERE id = ?", args: [...values, quote] });
    return;
  }
  const lead = fd.get("lead") ? id(fd, "lead") : null;
  // 128 random bits: the address cannot be guessed
  const [row] = await all<{ id: number }>("INSERT INTO quotes (name, contact, locale, title, service, package, items, plan, days, valid_on, note, lead_id, token, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id", [...values, lead, randomBytes(16).toString("base64url"), Date.now()]);
  return { go: `/admin/devis/${row.id}` };
});

/** Called when the message leaves or the link is copied: from then on the client can open the quote. */
export async function shareQuote(quote: number) {
  await requireAdmin();
  const now = Date.now();
  await write(
    { sql: "UPDATE quotes SET sent_at = coalesce(sent_at, ?) WHERE id = ?", args: [now, quote] },
    { sql: "UPDATE leads SET status = 'quoted', updated_at = ? WHERE status IN ('new', 'talking') AND id = (SELECT lead_id FROM quotes WHERE id = ?)", args: [now, quote] },
  );
  revalidatePath("/admin/(panel)", "layout");
}

export const deleteQuote = guarded(async (fd) => {
  await write({ sql: "DELETE FROM quotes WHERE id = ?", args: [id(fd)] });
  return { go: "/admin/devis" };
});

/* ---------- called by the client from the shared page, without an account ---------- */

/** Asked by the page itself once open, so the preview robots of WhatsApp do not count as a reader. */
export async function openedQuote(token: string) {
  const quote = await getSharedQuote(token);
  if (quote && !quote.seen_at) await write({ sql: "UPDATE quotes SET seen_at = ? WHERE id = ?", args: [Date.now(), quote.id] });
}

/** True once accepted. A quote that is out of date or withdrawn cannot be accepted, a second press changes nothing. */
export async function acceptQuote(token: string) {
  if (await tooMany("quote", await visitorIp(), 20, 10)) return false;
  const quote = await getSharedQuote(token);
  if (!quote || quote.state === "expired") return false;
  const now = Date.now();
  await write({ sql: "UPDATE quotes SET accepted_at = coalesce(accepted_at, ?), seen_at = coalesce(seen_at, ?) WHERE id = ?", args: [now, now, quote.id] });
  revalidatePath(`/devis/${token}`);
  return true;
}
