"use client";

import { useEffect, useState } from "react";
import type { ToastDetail } from "./bus";
import { Icon } from "./ui";

const STAYS = 6000;

/** What just happened, at the bottom of the screen, with a way back when there is one. Only the last one is shown. */
export default function Toasts() {
  const [shown, setShown] = useState<(ToastDetail & { at: number }) | null>(null);
  const [held, hold] = useState(false);
  useEffect(() => {
    const add = (e: Event) => setShown({ ...(e as CustomEvent<ToastDetail>).detail, at: Date.now() });
    window.addEventListener("bo:toast", add);
    return () => window.removeEventListener("bo:toast", add);
  }, []);
  useEffect(() => {
    if (!shown || held) return;
    const timer = setTimeout(() => setShown(null), STAYS);
    return () => clearTimeout(timer);
  }, [shown, held]);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-3 bottom-[calc(98px+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-7">
      {shown && (
        <div key={shown.at} onPointerEnter={() => hold(true)} onPointerLeave={() => hold(false)} className="toast glass glass-float pointer-events-auto flex min-h-[52px] max-w-full items-center gap-3 rounded-full py-1.5 pe-2 ps-5 [--fill:rgba(13,15,18,0.88)]">
          <Icon name="check" className="size-[18px] text-lime" />
          <span className="min-w-0 py-1 font-semibold leading-snug">{shown.text}</span>
          {shown.undo && (
            <button
              type="button"
              onClick={() => {
                shown.undo!();
                setShown(null);
              }}
              className="ms-1 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-bold text-bg transition-[scale] active:scale-95"
            >
              <Icon name="undo" className="size-4" /> Annuler
            </button>
          )}
          <button type="button" onClick={() => setShown(null)} aria-label="Fermer" className="grid size-10 shrink-0 place-items-center rounded-full text-ink/65 hover:bg-ink/10 hover:text-ink">
            <Icon name="close" className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
