import { getAgenda } from "@/lib/admin/data";
import { getAdmin } from "@/lib/admin/session";

/** Asked by the bell while the admin is open. A plain 401 without a session: a redirect would hand the login page to a script. */
export async function GET() {
  if (!(await getAdmin())) return new Response(null, { status: 401 });
  return Response.json((await getAgenda()).notices, { headers: { "Cache-Control": "private, no-store" } });
}
