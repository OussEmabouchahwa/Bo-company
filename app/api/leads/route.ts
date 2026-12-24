import { dbReady, write } from "@/lib/admin/db";
import { SERVICES, findOffer, type Service } from "@/lib/admin/offers";
import { tooMany, visitorIp } from "@/lib/admin/session";
import { isLocale } from "@/lib/site";

/** 4000 letters of Arabic and the short fields */
const MAX_BYTES = 16_000;

/**
 * Keeps the request typed in the contact form of the site, for /admin/demandes.
 * Public address: everything is checked, the price is read here and not taken from the browser, and floods are cut.
 */
export async function POST(request: Request) {
  if (!dbReady) return reply(503);
  if (!["same-origin", null].includes(request.headers.get("sec-fetch-site"))) return reply(403);
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return reply(413);
  if ((await tooMany("lead", await visitorIp(), 6, 10)) || (await tooMany("lead", "everyone", 120, 60))) return reply(429);

  const body = await request.text();
  if (body.length > MAX_BYTES) return reply(413);
  let sent: Record<string, unknown>;
  try {
    sent = Object(JSON.parse(body));
  } catch {
    return reply(400);
  }
  const field = (key: string, max: number) => (typeof sent[key] === "string" ? (sent[key] as string).trim().slice(0, max) : "");

  // people do not see this field, robots fill it: they get a normal answer
  if (field("website", 1)) return reply(204);

  const [name, contact, brief, service, id, locale] = [field("name", 80), field("contact", 120), field("brief", 4000), field("service", 20), field("package", 20), field("locale", 2)];
  const offer = findOffer(service, id);
  if (!SERVICES.includes(service as Service) || (id && !offer) || !isLocale(locale) || !(name || contact || brief)) return reply(400);

  const now = Date.now();
  await write({
    sql: "INSERT INTO leads (name, contact, service, package, price, brief, locale, source, status, note, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'site', 'new', '', ?, ?)",
    args: [name, contact, service, id, offer ? offer.price * 100 : null, brief, locale, now, now],
  });
  return reply(204);
}

const reply = (status: number) => new Response(null, { status });
