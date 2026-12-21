import TLink from "./TLink";
import Logo from "./Logo";
import { SITE, type Locale } from "@/lib/site";
import type { Dict } from "@/content";

export default function Footer({ locale, t, nav }: { locale: Locale; t: Dict["footer"]; nav: Dict["nav"] }) {
  const home = `/${locale}`;
  const social = [
    { label: t.linkedin, href: SITE.linkedin },
    { label: t.github, href: SITE.github },
    { label: t.portfolio, href: SITE.portfolio },
    ...(SITE.instagram ? [{ label: "Instagram", href: SITE.instagram }] : []),
  ];
  return (
    <footer className="relative overflow-hidden pb-8 pt-[clamp(60px,8vw,120px)]">
      <div className="wrap grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo className="h-8 w-auto text-lime" />
          <p className="mt-6 max-w-sm text-mute">{t.tagline}</p>
          <a href={`mailto:${SITE.email}`} className="mt-6 inline-block font-semibold underline decoration-lime decoration-2 underline-offset-4 hover:text-lime">
            {SITE.email}
          </a>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-col gap-3">
            {[
              [nav.agents, "#agents"],
              [nav.services, "#services"],
              [nav.work, "#work"],
              [nav.pricing, "#pricing"],
              [nav.contact, "#contact"],
            ].map(([l, h]) => (
              <li key={h}>
                <TLink href={`${home}${h}`} className="label hover:text-lime">
                  {l}
                </TLink>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="label mb-4 text-mute">{t.follow}</p>
          <ul className="flex flex-col gap-3">
            {social.map((s) => (
              <li key={s.href}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="label hover:text-lime">
                  {s.label} <span className="arrow">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="display chrome-text mt-[clamp(40px,7vw,100px)] select-none text-center text-[clamp(5rem,26vw,28rem)] leading-[0.8]" aria-hidden dir="ltr">
        BO®
      </p>
      <div className="wrap mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-mute">
        <p>
          © {new Date().getFullYear()} BO Studio. {t.rights}
        </p>
        <a href="#top" className="label hover:text-lime">
          {t.top} ↑
        </a>
      </div>
    </footer>
  );
}
