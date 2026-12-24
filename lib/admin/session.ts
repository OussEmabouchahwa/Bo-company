import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { one, write } from "./db";

const COOKIE = "bo_admin";
const DAYS = 30;
const sha = (value: string) => createHash("sha256").update(value).digest("hex");

export type Admin = { id: number; name: string; email: string; session: string };

/** The signed-in admin or null. Read once per request. The database only holds a fingerprint of the cookie. */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const sql = "SELECT a.id, a.name, a.email, s.id AS session FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.id = ? AND s.expires_at > ?";
  return (await one<Admin>(sql, [sha(token), Date.now()])) ?? null;
});

/** Every admin query and action starts here: hiding a page is not a protection. */
export async function requireAdmin(): Promise<Admin> {
  return (await getAdmin()) ?? redirect("/admin/login");
}

export async function openSession(adminId: number) {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const h = await headers();
  await write(
    { sql: "DELETE FROM sessions WHERE expires_at < ?", args: [now] },
    { sql: "INSERT INTO sessions (id, admin_id, device, created_at, expires_at) VALUES (?, ?, ?, ?, ?)", args: [sha(token), adminId, device(h.get("user-agent") ?? ""), now, now + DAYS * 864e5] },
  );
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/admin",
    maxAge: DAYS * 86400,
    // http is for a computer or a phone on the local network, every host online is https
    secure: h.get("x-forwarded-proto")?.startsWith("https") ?? false,
  });
}

export async function closeSession() {
  const admin = await getAdmin();
  if (admin) await write({ sql: "DELETE FROM sessions WHERE id = ?", args: [admin.session] });
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

const BROWSERS = { Edg: "Edge", OPR: "Opera", SamsungBrowser: "Samsung Internet", Firefox: "Firefox", Chrome: "Chrome", Safari: "Safari" };
const SYSTEMS = { iPhone: "iPhone", iPad: "iPad", Android: "Android", Windows: "Windows", "Mac OS": "Mac", Linux: "Linux" };

/** Edge also says "Chrome" and Chrome also says "Safari", so the order of the lists matters. */
function device(agent: string) {
  const first = (names: Record<string, string>) => Object.entries(names).find(([key]) => agent.includes(key))?.[1];
  return `${first(BROWSERS) ?? "Navigateur"} · ${first(SYSTEMS) ?? "appareil inconnu"}`;
}

/**
 * Counts this try, then says if there were too many. Counting first leaves no gap for tries sent at the same time.
 * Kept in the database because online each request can land on another server. The address is hashed and gone after an hour.
 */
export async function tooMany(what: string, who: string, max: number, minutes: number) {
  const key = sha(`${what}:${who}`);
  const now = Date.now();
  await write({ sql: "DELETE FROM hits WHERE at < ?", args: [now - 36e5] }, { sql: "INSERT INTO hits (key, at) VALUES (?, ?)", args: [key, now] });
  const row = await one<{ n: number }>("SELECT count(*) AS n FROM hits WHERE key = ? AND at > ?", [key, now - minutes * 6e4]);
  return row!.n > max;
}

export async function forgetTries(what: string, who: string) {
  await write({ sql: "DELETE FROM hits WHERE key = ?", args: [sha(`${what}:${who}`)] });
}

export async function visitorIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "";
}
