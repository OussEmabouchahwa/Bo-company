/** Days are "YYYY-MM-DD" strings (they sort by themselves), money is in cents. Used by the server and the browser. */
const ZONE = "Africa/Tunis";
const DAY = 864e5;

export const dayOf = (ms: number) => new Intl.DateTimeFormat("sv-SE", { timeZone: ZONE }).format(ms);
export const today = () => dayOf(Date.now());
export const addDays = (day: string, n: number) => new Date(Date.parse(day) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/** Same day next month, or its last day when that month is shorter (31 Jan, then 28 Feb). */
export function nextMonth(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d, last))).toISOString().slice(0, 10);
}

/** The last 12 months, oldest first, as "YYYY-MM". */
export function last12Months(day: string) {
  const [y, m] = day.split("-").map(Number);
  return Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(y, m - 12 + i, 1)).toISOString().slice(0, 7));
}

/** Arabic text, but the digits everyone uses in Tunisia. */
const tag = (locale: string) => (locale === "ar" ? "ar-TN-u-nu-latn" : locale);

export const euro = (cents: number, locale = "fr") => new Intl.NumberFormat(tag(locale), { style: "currency", currency: "EUR", trailingZeroDisplay: "stripIfInteger" }).format(cents / 100);

const date = (day: string, options: Intl.DateTimeFormatOptions, locale = "fr") => new Intl.DateTimeFormat(tag(locale), { timeZone: "UTC", ...options }).format(Date.parse(day));
export const monthName = (month: string, style: "long" | "short" = "long") => date(`${month}-01`, { month: style });
export const longDay = (day: string) => date(day, { weekday: "long", day: "numeric", month: "long" });
/** The year is only written when the day is more than six months away. */
export const shortDay = (day: string, locale?: string) => date(day, { day: "numeric", month: "short", ...(Math.abs(daysBetween(today(), day)) > 183 && { year: "numeric" }) }, locale);
export const fullDay = (day: string, locale?: string) => date(day, { day: "numeric", month: "long", year: "numeric" }, locale);

/** "aujourd'hui", "demain", "il y a 3 jours" */
export const relativeDay = (day: string) => new Intl.RelativeTimeFormat("fr", { numeric: "auto" }).format(daysBetween(today(), day), "day");

/** "il y a 5 minutes", then hours, then days */
export function ago(ms: number) {
  const minutes = Math.floor((Date.now() - ms) / 6e4);
  const r = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return r.format(-minutes, "minute");
  if (minutes < 1440) return r.format(-Math.floor(minutes / 60), "hour");
  return r.format(-daysBetween(dayOf(ms), today()), "day");
}

/** What the visitor typed in the contact field: an e-mail, a phone number, or something else (an Instagram name). */
export function readContact(contact: string) {
  const email = contact.match(/[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+/)?.[0] ?? "";
  const phone = contact.replace(email, "").match(/\+?\d[\d\s().-]{6,}\d/)?.[0] ?? "";
  return { email: email.toLowerCase(), phone };
}

/** Digits for wa.me. Eight digits is a Tunisian number without its country code. */
export function whatsapp(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits.length === 8 ? "216" : ""}${digits}?text=${encodeURIComponent(text)}`;
}

/** Letters without accents or capitals: "Lucía" is found with "lucia". */
export const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** True when every word typed is somewhere in the texts. Numbers also match a phone written with spaces. */
export function matches(query: string, ...texts: string[]) {
  const all = fold(texts.join(" "));
  const digits = all.replace(/[^\d]/g, "");
  return fold(query)
    .split(/\s+/)
    .every((word) => all.includes(word) || (/^\+?\d{3,}$/.test(word) && digits.includes(word.replace("+", ""))));
}
