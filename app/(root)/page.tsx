import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function Root() {
  const h = await headers();
  const accept = (h.get("accept-language") ?? "").toLowerCase();
  const picked =
    accept
      .split(",")
      .map((p) => p.trim().slice(0, 2))
      .find((c): c is Locale => (LOCALES as readonly string[]).includes(c)) ?? DEFAULT_LOCALE;
  redirect(`/${picked}`);
}
