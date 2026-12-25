"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cx } from "@/lib/utils";
import Drop from "./Drop";
import { GROUPS, isActive } from "./links";
import { Brand, Icon } from "./ui";

export type Counts = Partial<Record<string, { n: number; lime?: boolean; says: string }>>;

/** Side menu of the computer. Folded, it keeps the icons only; the choice is remembered by this browser. */
export default function Sidebar({ counts, goal, folded: start }: { counts: Counts; goal: { share: number; got: string; aim: string; month: string } | null; folded: boolean }) {
  const path = usePathname();
  const [folded, fold] = useState(start);
  const toggle = () => {
    document.cookie = `regie_menu=${folded ? "large" : "small"}; path=/admin; max-age=31536000; samesite=lax`;
    fold(!folded);
  };
  // everything that only makes sense with room fades away with the width
  const words = cx("whitespace-nowrap transition-opacity duration-200", folded && "opacity-0");

  return (
    <aside className={cx("sticky top-3.5 z-20 my-3.5 ms-3.5 hidden h-[calc(100dvh-28px)] shrink-0 transition-[width] duration-300 ease-(--ease) lg:block", folded ? "w-[76px]" : "w-[252px]")}>
      <div className="glass glass-float flex h-full flex-col overflow-hidden p-3">
        <div className="flex h-14 items-center overflow-hidden ps-2.5">
          <Brand href="/admin" short={folded} />
        </div>
        <nav aria-label="Menu de la régie" className="relative mt-3 flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden no-scrollbar">
          <Drop active={`${path}${folded}`} className="bg-ink/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),inset_3px_0_0_var(--color-lime)]" />
          {GROUPS.map((g, i) => (
            <div key={g.name} className="contents">
              <p className={cx("px-3 pb-1.5 text-xs font-semibold text-ink/55", i > 0 && "pt-5", words)} aria-hidden>
                {g.name}
              </p>
              {g.links.map((l) => {
                const active = isActive(l.href, path);
                const count = counts[l.href];
                return (
                  <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} title={folded ? l.label : undefined} className={cx("relative flex min-h-12 shrink-0 items-center gap-3.5 rounded-[14px] px-[15px] font-semibold transition-colors", active ? "text-ink" : "text-ink/70 hover:text-ink")}>
                    <Icon name={l.icon} className="size-[21px]" />
                    <span className={cx("flex-1", words)}>{l.label}</span>
                    {!!count?.n && (
                      <span className={cx("grid h-[22px] min-w-[22px] place-items-center rounded-full px-1.5 text-xs font-bold tabular-nums", count.lime ? "bg-lime text-bg" : "bg-ink text-bg", folded && "absolute end-1.5 top-1 h-[18px] min-w-[18px] text-[11px]")}>
                        {count.n}
                        <span className="sr-only"> {count.says}</span>
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {goal && (
          <Link href="/admin/chiffres" title={folded ? `Objectif : ${goal.got} sur ${goal.aim}` : undefined} className="mt-3 flex items-center gap-3 overflow-hidden rounded-[18px] bg-black/30 p-2 ring-1 ring-inset ring-ink/10 transition-colors hover:bg-black/45">
            <Ring share={goal.share} />
            <span className={cx("min-w-0 flex-1 text-sm leading-tight", words)}>
              <span className="block text-ink/65">Objectif de {goal.month}</span>
              <span className="mt-0.5 block font-semibold tabular-nums">
                {goal.got} sur {goal.aim}
              </span>
            </span>
          </Link>
        )}
        <div className="mt-2 flex items-center overflow-hidden">
          <button type="button" onClick={toggle} aria-pressed={undefined} aria-label={folded ? "Ouvrir le menu" : "Réduire le menu"} title={folded ? "Ouvrir le menu" : "Réduire le menu"} className="grid size-[52px] shrink-0 place-items-center rounded-[14px] text-ink/65 transition-colors hover:bg-ink/10 hover:text-ink">
            <Icon name="side" className="size-[21px]" />
          </button>
          <a href="/fr" target="_blank" tabIndex={folded ? -1 : undefined} className={cx("flex min-h-12 flex-1 items-center gap-2 px-1 text-sm font-semibold text-ink/65 hover:text-ink", words)}>
            Voir le site <span className="arrow">↗</span>
          </a>
        </div>
      </div>
    </aside>
  );
}

const AROUND = 2 * Math.PI * 15.5;

/** Part of the goal already reached. */
function Ring({ share }: { share: number }) {
  return (
    <span className="relative grid size-9 shrink-0 place-items-center">
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="4" aria-hidden>
        <circle cx="18" cy="18" r="15.5" className="stroke-ink/15" />
        <circle cx="18" cy="18" r="15.5" className="stroke-lime transition-[stroke-dashoffset] duration-700" strokeLinecap="round" strokeDasharray={AROUND} strokeDashoffset={AROUND * (1 - Math.min(1, share))} />
      </svg>
      <span className="text-[10px] font-bold tabular-nums">{Math.min(999, Math.round(share * 100))}</span>
    </span>
  );
}
