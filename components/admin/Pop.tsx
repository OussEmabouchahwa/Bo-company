"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/lib/utils";
import { morph } from "./morph";
import { Icon, type IconName } from "./ui";

/**
 * A round button of the top bar and the window it turns into. Closes with Escape, a press outside or a change of page.
 * `above`: grows upwards, for the bar at the bottom of a phone.
 */
export default function Pop({ label, icon, face, badge, look, width = 380, above, onOpen, children }: { label: string; icon?: IconName; face?: ReactNode; badge?: number; look?: string; width?: number; above?: boolean; onOpen?: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const path = usePathname();

  const close = async (refocus: boolean) => {
    if (win.current) await morph(win.current, button.current!, true);
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  useEffect(() => setOpen(false), [path]);
  useLayoutEffect(() => {
    if (!open) return;
    morph(win.current!, button.current!);
    win.current!.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => !box.current?.contains(e.target as Node) && close(false);
    const escape = (e: KeyboardEvent) => e.key === "Escape" && close(true);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-label={badge ? `${label}, ${badge} à voir` : label}
        aria-expanded={open}
        aria-haspopup="dialog"
        title={label}
        onClick={() => {
          setOpen(true);
          onOpen?.();
        }}
        className={cx("relative grid size-11 place-items-center rounded-full transition-[background-color,scale] duration-200 active:scale-95", look ?? "text-ink/80 hover:bg-ink/10 hover:text-ink")}
      >
        {face ?? <Icon name={icon!} />}
        {!!badge && (
          <span key={badge} className="ping absolute end-0.5 top-0.5 grid h-[19px] min-w-[19px] place-items-center rounded-full bg-lime px-1 text-[11px] font-bold tabular-nums text-bg" aria-hidden>
            {badge}
          </span>
        )}
      </button>
      {open && (
        <div ref={win} role="dialog" aria-label={label} tabIndex={-1} style={{ width: `min(${width}px, 100vw - 24px)` }} className={cx("glass glass-float absolute z-50 max-h-[min(640px,78dvh)] overflow-y-auto overscroll-contain p-2.5 outline-none [--fill:rgba(13,15,18,0.86)]", above ? "bottom-0 left-1/2 -translate-x-1/2" : "-end-1 -top-1 max-sm:-end-3")}>
          {children}
        </div>
      )}
    </div>
  );
}
