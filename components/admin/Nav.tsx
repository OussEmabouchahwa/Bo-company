"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/utils";
import { Icon, type IconName } from "./ui";

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Accueil", icon: "home" },
  { href: "/admin/demandes", label: "Demandes", icon: "inbox" },
  { href: "/admin/projets", label: "Projets", icon: "board" },
  { href: "/admin/clients", label: "Clients", icon: "people" },
  { href: "/admin/paiements", label: "Paiements", icon: "money" },
];
const SETTINGS = { href: "/admin/reglages", label: "Réglages", icon: "gear" } as const;

/** Side menu on a computer, bar under the thumb on a phone. The lime mark is the playhead of the planning. */
export default function Nav({ waiting, bar }: { waiting: number; bar?: boolean }) {
  const path = usePathname();
  const links = bar ? LINKS : [...LINKS, SETTINGS];
  return (
    <nav aria-label="Menu de l'admin" className={bar ? "fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-ink/10 bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" : "flex flex-col gap-1"}>
      {links.map((l) => {
        const active = l.href === "/admin" ? path === l.href : path.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cx("relative font-semibold transition-colors", bar ? "flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11px]" : "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px]", active ? "text-ink" : "text-ink/65 hover:text-ink", active && !bar && "bg-ink/[0.07]")}
          >
            {active && <span className={cx("absolute bg-lime", bar ? "inset-x-[30%] top-0 h-[3px] rounded-b-full" : "inset-y-2.5 -start-4 w-[3px] rounded-e-full")} />}
            <Icon name={l.icon} className={bar ? "size-[22px]" : "size-5"} />
            {l.label}
            {l.icon === "inbox" && waiting > 0 && (
              <span className={cx("grid h-5 min-w-5 place-items-center rounded-full bg-lime px-1.5 text-xs font-bold tabular-nums text-bg", bar ? "absolute start-1/2 top-1.5 ms-1" : "ms-auto")}>
                {waiting}
                <span className="sr-only"> nouvelles</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
