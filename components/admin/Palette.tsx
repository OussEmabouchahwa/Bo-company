"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { matches } from "@/lib/admin/format";
import type { Found } from "@/lib/admin/search";
import { cx } from "@/lib/utils";
import { openSheet } from "./bus";
import { MAKE, PAGES } from "./links";
import { morph } from "./morph";
import { Icon, type IconName } from "./ui";

type Row = { group: string; title: string; sub?: string; icon: IconName; run: () => void };

/** Search in everything, and shortcuts to create or go somewhere. The bar itself becomes the window; Ctrl K opens it at once. */
export default function Palette() {
  const router = useRouter();
  const win = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; rows: Found[] }>({ query: "", rows: [] });
  const [at, setAt] = useState(0);
  const typed = query.trim();

  const show = (grow: boolean) => {
    if (win.current!.open) return;
    setOpen(true);
    win.current!.showModal();
    if (grow) morph(win.current!, button.current!);
  };
  const hide = async (shrink = true) => {
    if (shrink) await morph(win.current!, button.current!, true);
    win.current?.close();
    setOpen(false);
    setQuery("");
    setAt(0);
  };

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (win.current!.open) hide(false);
        else if (!document.querySelector("dialog[open]")) show(false);
      }
    };
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  }, []);

  useEffect(() => {
    if (typed.length < 2) return;
    const stop = new AbortController();
    const wait = setTimeout(async () => {
      const answer = await fetch(`/admin/search?q=${encodeURIComponent(typed)}`, { signal: stop.signal }).catch(() => null);
      if (answer?.ok && !stop.signal.aborted) setFound({ query: typed, rows: await answer.json() });
    }, 120);
    return () => {
      clearTimeout(wait);
      stop.abort();
    };
  }, [typed]);

  const go = (href: string) => {
    hide(false);
    router.push(href);
  };
  const make = MAKE.map((m): Row => ({ group: "Créer", title: m.label, icon: m.icon, run: () => hide(false).then(() => openSheet(m.sheet)) }));
  const pages = PAGES.map((p): Row => ({ group: "Aller à", title: p.label, icon: p.icon, run: () => go(p.href) }));
  const records = typed.length < 2 ? [] : found.rows.map((f): Row => ({ ...f, run: () => go(f.href) }));
  const rows = typed ? [...records, ...[...make, ...pages].filter((r) => matches(typed, r.title))] : [...make, ...pages];
  const current = Math.min(at, rows.length - 1);
  const waiting = typed.length >= 2 && found.query !== typed;

  return (
    <>
      <button ref={button} type="button" onClick={() => show(true)} aria-label="Chercher" aria-keyshortcuts="Control+K" className="flex h-11 min-w-11 items-center justify-center gap-2.5 rounded-full text-ink/70 transition-colors hover:text-ink lg:w-[clamp(220px,24vw,340px)] lg:justify-start lg:bg-black/30 lg:px-4 lg:ring-1 lg:ring-inset lg:ring-ink/12 lg:hover:ring-ink/30">
        <Icon name="search" className="size-5 lg:size-[18px]" />
        <span className="hidden flex-1 text-start lg:inline">Chercher</span>
        <kbd className="hidden rounded-md px-1.5 py-0.5 font-body text-xs text-ink/65 ring-1 ring-ink/20 lg:inline">Ctrl K</kbd>
      </button>

      <dialog
        ref={win}
        aria-label="Chercher dans la régie"
        onClick={(e) => e.target === e.currentTarget && hide()}
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        className="palette glass glass-float fixed inset-x-0 top-3.5 mx-auto w-[min(660px,100vw-24px)] overflow-hidden p-0 [--fill:rgba(13,15,18,0.86)]"
      >
        {open && (
          <div>
            <div className="flex items-center gap-3 border-b border-ink/10 px-5">
              <Icon name="search" className={cx("size-5 text-ink/65", waiting && "animate-pulse")} />
              <input
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setAt(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    const next = (current + (e.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length;
                    setAt(next);
                    document.getElementById(`${list}${next}`)?.scrollIntoView({ block: "nearest" });
                  }
                  if (e.key === "Enter") {
                    // without this the same press would also click the first button of the form it opens
                    e.preventDefault();
                    rows[current]?.run();
                  }
                }}
                role="combobox"
                aria-expanded
                aria-controls={list}
                aria-activedescendant={rows.length ? `${list}${current}` : undefined}
                aria-label="Chercher un client, un projet, une demande ou un paiement"
                placeholder="Un nom, un numéro, un projet…"
                className="h-16 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-ink/45"
              />
              <button type="button" onClick={() => hide()} aria-label="Fermer" className="-me-2 grid size-11 place-items-center rounded-full text-ink/65 hover:bg-ink/10 hover:text-ink">
                <Icon name="close" />
              </button>
            </div>
            <ul id={list} role="listbox" aria-label="Résultats" className="max-h-[min(440px,60dvh)] overflow-y-auto overscroll-contain p-2">
              {rows.map((r, i) => (
                <li key={`${r.group}${r.title}${r.sub}${i}`} role="presentation">
                  {rows[i - 1]?.group !== r.group && <p className="px-3 pb-1 pt-3 text-xs font-semibold text-ink/60">{r.group}</p>}
                  <div id={`${list}${i}`} role="option" aria-selected={i === current} onClick={r.run} onPointerMove={() => i !== current && setAt(i)} className={cx("flex min-h-12 cursor-pointer items-center gap-3.5 rounded-2xl px-3 py-2", i === current && "bg-ink/[0.09]")}>
                    <span className={cx("grid size-9 shrink-0 place-items-center rounded-xl", i === current ? "bg-lime text-bg" : "bg-ink/[0.08]")}>
                      <Icon name={r.icon} className="size-[18px]" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-left font-semibold" dir="auto">
                        {r.title}
                      </span>
                      {r.sub && <span className="block truncate text-sm text-ink/65">{r.sub}</span>}
                    </span>
                    {i === current && <Icon name="next" className="size-4 text-ink/60" />}
                  </div>
                </li>
              ))}
            </ul>
            {!rows.length && <p className="px-6 pb-8 pt-3 text-center text-ink/70">{waiting ? "Recherche…" : `Rien trouvé pour « ${typed} ».`}</p>}
          </div>
        )}
      </dialog>
    </>
  );
}
