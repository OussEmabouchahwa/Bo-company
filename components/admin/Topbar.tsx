"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Notice } from "@/lib/admin/data";
import { cx } from "@/lib/utils";
import Bell from "./Bell";
import { Make } from "./Dock";
import Palette from "./Palette";
import Pop from "./Pop";
import { useBusy } from "./Spotlight";
import { DOCK, sectionOf } from "./links";
import { Brand, Icon } from "./ui";

/** The bar over every page: where you are, search, create, notifications and account. Each round button turns into its window. */
export default function Topbar({ name, email, notices, signOut }: { name: string; email: string; notices: Notice[]; signOut: ReactNode }) {
  const path = usePathname();
  const busy = useBusy();
  const section = sectionOf(path);
  const inside = path !== section.href;
  return (
    <header className="sticky top-[max(0.75rem,env(safe-area-inset-top))] z-30 mx-3 h-[60px] lg:top-3.5 lg:mx-0">
      {/* the glass is a layer of its own: a window opened from the bar would not blur the page from inside it */}
      <div className={cx("glass glass-float glass-bar absolute inset-0 rounded-full", busy && "busy")} aria-hidden />
      <div className="relative grid h-full grid-cols-[1fr_auto_auto] items-center gap-0.5 px-2 lg:grid-cols-[1fr_auto_1fr] lg:gap-3">
        <div className="flex min-w-0 items-center gap-2 ps-3">
          <span className="lg:hidden">
            <Brand href="/admin" />
          </span>
          <p className="hidden min-w-0 items-center gap-2.5 truncate font-semibold lg:flex">
            <Icon name={section.icon} className="size-[19px] text-ink/60" />
            {inside ? (
              <Link href={section.href} className="text-ink/70 transition-colors hover:text-ink">
                {section.label}
              </Link>
            ) : (
              section.label
            )}
            {inside && (
              <>
                <span className="text-ink/60" aria-hidden>
                  /
                </span>
                Fiche
              </>
            )}
          </p>
        </div>
        <Palette />
        <div className="flex items-center justify-end gap-0.5 lg:gap-1.5">
          <span className="hidden lg:block">
            <Pop label="Créer" icon="plus" look="bg-lime text-bg hover:bg-ink" width={300}>
              <Make />
            </Pop>
          </span>
          <Bell first={notices} />
          <Pop label="Votre compte" face={<span className="grid size-9 place-items-center rounded-full bg-ink/15 text-sm font-bold uppercase ring-1 ring-inset ring-ink/20">{name[0]}</span>} width={300}>
            <div className="rise">
              <p className="border-b border-ink/10 px-3 pb-3.5 pt-2">
                <span className="block truncate font-bold">{name}</span>
                <span className="block truncate text-sm text-ink/65">{email}</span>
              </p>
              <ul className="py-1.5" style={{ ["--i" as string]: 1 }}>
                {DOCK.rest.map((l) => (
                  <li key={l.href} className={cx(l.href !== "/admin/reglages" && "lg:hidden")}>
                    <Link href={l.href} className="flex min-h-12 items-center gap-3.5 rounded-2xl px-3 font-semibold hover:bg-ink/[0.08]">
                      <Icon name={l.icon} className="text-ink/70" /> {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a href="/fr" target="_blank" className="flex min-h-12 items-center gap-3.5 rounded-2xl px-3 font-semibold hover:bg-ink/[0.08]">
                    <Icon name="link" className="text-ink/70" /> Voir le site
                  </a>
                </li>
              </ul>
              <div className="border-t border-ink/10 pt-1.5" style={{ ["--i" as string]: 2 }}>
                {signOut}
              </div>
            </div>
          </Pop>
        </div>
      </div>
    </header>
  );
}
