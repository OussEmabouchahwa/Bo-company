import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BASE, DEFAULT_LOCALE, LOCALES, LOCALE_LABEL, STATIC, type Locale } from "@/lib/site";

// GitHub Pages has no server to read the languages of the visitor: the page picks one before it shows anything
const PICK = `location.replace("${BASE}/"+(navigator.languages.map(l=>l.slice(0,2).toLowerCase()).find(l=>${JSON.stringify(LOCALES)}.includes(l))||"${DEFAULT_LOCALE}")+location.hash)`;

export default async function Root() {
  if (STATIC)
    return (
      <>
        <script dangerouslySetInnerHTML={{ __html: PICK }} />
        <noscript>
          {LOCALES.map((l) => (
            <a key={l} href={`${BASE}/${l}`} style={{ color: "#F5F4F0", marginInlineEnd: 20 }}>
              {LOCALE_LABEL[l]}
            </a>
          ))}
        </noscript>
      </>
    );
  const h = await headers();
  const accept = (h.get("accept-language") ?? "").toLowerCase();
  const picked =
    accept
      .split(",")
      .map((p) => p.trim().slice(0, 2))
      .find((c): c is Locale => (LOCALES as readonly string[]).includes(c)) ?? DEFAULT_LOCALE;
  redirect(`/${picked}`);
}
