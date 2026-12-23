"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import TLink from "./TLink";
import Logo from "./Logo";
import Magnetic from "./Magnetic";
import { LOCALES, LOCALE_LABEL, type Locale } from "@/lib/site";
import type { Dict } from "@/content";
import { cx } from "@/lib/utils";

export default function Nav({ locale, t, langLabel }: { locale: Locale; t: Dict["nav"]; langLabel: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      setHidden(y > last && y > 240);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("lenis-stopped", open);
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const swap = (l: Locale) => {
    const parts = pathname.split("/");
    parts[1] = l;
    return parts.join("/") || `/${l}`;
  };

  const links = [
    { href: `/${locale}#agents`, label: t.agents },
    { href: `/${locale}#services`, label: t.services },
    { href: `/${locale}#work`, label: t.work },
    { href: `/${locale}#pricing`, label: t.pricing },
    { href: `/${locale}#contact`, label: t.contact },
  ];
  const home = `/${locale}`;
  const isHome = pathname === home;
  const hashFix = (href: string) => (isHome ? href.slice(home.length) : href);

  return (
    <>
      <a href="#main" className="skip">
        {t.skip}
      </a>
      <header className={cx("fixed inset-x-0 top-0 z-[600] transition-transform duration-500", hidden && !open ? "-translate-y-full" : "translate-y-0", open ? "bg-bg" : solid && "bg-bg/70 backdrop-blur-md")}>
        <div className="wrap flex h-[68px] items-center justify-between gap-6">
          <TLink href={home} className="flex min-h-11 items-center gap-3" aria-label="BO Studio">
            <Logo className="h-[22px] w-auto text-ink" />
            <span className="hidden text-[0.78rem] font-bold tracking-[0.18em] sm:inline">STUDIO<sup className="ms-0.5 text-lime">®</sup></span>
          </TLink>

          <nav className="hidden items-center gap-8 xl:flex" aria-label="Primary">
            {links.map((l) => (
              <TLink key={l.href} href={hashFix(l.href)} className="label text-ink/70 transition-colors hover:text-lime">
                {l.label}
              </TLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1 md:flex" role="group" aria-label={langLabel}>
              {LOCALES.map((l) => (
                <TLink key={l} href={swap(l)} lang={l} aria-current={l === locale ? "true" : undefined} className={cx("label grid h-11 min-w-11 place-items-center rounded-full px-2.5 transition-colors", l === locale ? "bg-ink text-bg" : "text-ink/60 hover:text-lime")}>
                  {LOCALE_LABEL[l]}
                </TLink>
              ))}
            </div>
            <Magnetic className="hidden sm:inline-block">
              <TLink href={hashFix(`/${locale}#contact`)} className="btn btn-lime !py-3">
                {t.cta}
              </TLink>
            </Magnetic>
            <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" className={cx("label relative flex h-11 items-center gap-2 rounded-full border px-4 transition-colors xl:hidden", open ? "border-lime text-lime" : "border-ink/25")}>
              {open ? t.close : t.menu}
            </button>
          </div>
        </div>
      </header>

      <div id="menu" data-lenis-prevent className={cx("fixed inset-0 z-[550] flex flex-col justify-between gap-8 overflow-y-auto overscroll-contain bg-bg px-[var(--gutter)] pb-10 pt-24 transition-[clip-path] duration-700 xl:hidden", open ? "[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(0_0_100%_0)] pointer-events-none")} aria-hidden={!open}>
        <nav className="flex flex-col gap-2">
          {links.map((l, i) => (
            <TLink key={l.href} href={hashFix(l.href)} onClick={() => setOpen(false)} className="display py-2.5 text-[clamp(1.7rem,min(9vw,11vh),4rem)] transition-colors hover:text-lime" style={{ transitionDelay: `${i * 40}ms` }} tabIndex={open ? 0 : -1}>
              {l.label}
            </TLink>
          ))}
        </nav>
        <div className="flex flex-col gap-6">
          <div className="flex gap-2" role="group" aria-label={langLabel}>
            {LOCALES.map((l) => (
              <TLink key={l} href={swap(l)} lang={l} tabIndex={open ? 0 : -1} className={cx("label grid h-11 place-items-center rounded-full border px-4", l === locale ? "border-lime bg-lime text-bg" : "border-ink/25")}>
                {LOCALE_LABEL[l]}
              </TLink>
            ))}
          </div>
          <TLink href={hashFix(`/${locale}#contact`)} onClick={() => setOpen(false)} className="btn btn-lime w-full justify-center" tabIndex={open ? 0 : -1}>
            {t.cta}
          </TLink>
        </div>
      </div>
    </>
  );
}
