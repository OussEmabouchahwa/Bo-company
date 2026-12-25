/** Reads and checks what a form sends. Nothing from the browser reaches the database without passing here. */

/** Its message is shown to the person as is. */
export class Invalid extends Error {}

/** Trimmed text. `required` is the message shown when it is empty. */
export function text(fd: FormData, key: string, max: number, required?: string) {
  const value = String(fd.get(key) ?? "").trim();
  if (!value && required) throw new Invalid(required);
  if (value.length > max) throw new Invalid(`Un des textes est trop long : ${max} caractères au maximum.`);
  return value;
}

export function email(fd: FormData, key: string, required?: string) {
  const value = text(fd, key, 200, required).toLowerCase();
  if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) throw new Invalid("L'adresse e-mail n'est pas valide.");
  return value;
}

export function id(fd: FormData, key = "id") {
  const value = Number(fd.get(key));
  if (!Number.isSafeInteger(value) || value < 1) throw new Invalid("Cet élément n'existe plus. Rechargez la page.");
  return value;
}

export function pick<T extends string>(fd: FormData, key: string, list: readonly T[]): T {
  const value = fd.get(key) as T;
  if (!list.includes(value)) throw new Invalid("Un des choix n'est pas valide. Rechargez la page.");
  return value;
}

/** "1 250,50" or "1250.5" gives 125050 cents. Empty gives null. */
export const cents = (fd: FormData, key: string) => amount(String(fd.get(key) ?? ""));

export function amount(typed: string) {
  const raw = typed.replace(/[\s€]/g, "").replace(",", ".");
  if (!raw) return null;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(raw)) throw new Invalid("Le montant n'est pas valide. Exemple : 150 ou 49,90.");
  return Math.round(Number(raw) * 100);
}

/** "2026-12-24", or null when empty. */
export function day(fd: FormData, key: string) {
  const raw = String(fd.get(key) ?? "");
  if (!raw) return null;
  const time = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? Date.parse(raw) : NaN;
  // 2026-02-31 parses to nothing or to another day: both are refused
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== raw) throw new Invalid("Une des dates n'est pas valide.");
  return raw;
}

/** What an action answers to its form. */
export type State = { ok?: string; error?: string } | null;
