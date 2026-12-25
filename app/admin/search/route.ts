import { search } from "@/lib/admin/search";
import { getAdmin } from "@/lib/admin/session";

/** Asked by the search window at each pause in the typing. */
export async function GET(request: Request) {
  if (!(await getAdmin())) return new Response(null, { status: 401 });
  const query = (new URL(request.url).searchParams.get("q") ?? "").trim().slice(0, 80);
  return Response.json(query ? await search(query) : [], { headers: { "Cache-Control": "private, no-store" } });
}
