"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/utils";
import Drop from "./Drop";
import Pop from "./Pop";
import type { Counts } from "./Sidebar";
import { openSheet } from "./bus";
import { DOCK, MAKE, isActive, type NavLink } from "./links";
import { Icon } from "./ui";

/** Menu of the phone: four places and, in the middle, what to create. */
export default function Dock({ counts }: { counts: Counts }) {
  const path = usePathname();
  const item = (l: NavLink) => {
    const active = isActive(l.href, path);
    const count = counts[l.href];
    return (
      <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={cx("relative flex h-[58px] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors", active ? "text-ink" : "text-ink/70")}>
        <Icon name={l.icon} className="size-[22px]" />
        {l.label}
        {!!count?.n && (
          <span className={cx("absolute start-1/2 top-1 ms-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[11px] font-bold tabular-nums", count.lime ? "bg-lime text-bg" : "bg-ink text-bg")}>
            {count.n}
            <span className="sr-only"> {count.says}</span>
          </span>
        )}
      </Link>
    );
  };
  return (
    <div className="fixed inset-x-3 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md lg:hidden">
      <div className="glass glass-float glass-bar absolute inset-0 rounded-full" aria-hidden />
      <nav aria-label="Menu de la régie" className="relative flex items-center p-1.5">
        <Drop active={path} className="rounded-full bg-ink/[0.13] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]" />
        {DOCK.left.map(item)}
        <Pop label="Créer" face={<Icon name="plus" className="size-6" />} look="mx-1.5 size-[52px]! bg-lime text-bg" width={300} above>
          <Make />
        </Pop>
        {DOCK.right.map(item)}
      </nav>
    </div>
  );
}

/** What can be created from anywhere. */
export function Make() {
  return (
    <ul className="rise">
      {MAKE.map((m, i) => (
        <li key={m.sheet} style={{ ["--i" as string]: i }}>
          <button type="button" onClick={() => openSheet(m.sheet)} className="flex min-h-[52px] w-full items-center gap-3.5 rounded-2xl px-3 text-start font-semibold transition-colors hover:bg-ink/[0.08]">
            <span className="grid size-9 place-items-center rounded-xl bg-ink/[0.09]">
              <Icon name={m.icon} className="size-[18px]" />
            </span>
            {m.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
