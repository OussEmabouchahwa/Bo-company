"use client";

import { useState } from "react";
import { euro } from "@/lib/admin/format";
import type { QuoteLine } from "@/lib/admin/quotes";
import { Icon } from "./ui";

const BOX = "h-12 rounded-xl border border-ink/20 bg-black/40 px-4 text-base outline-none transition-colors placeholder:text-mute hover:border-ink/40 focus:border-lime lg:text-[15px]";
const MOST = 12;

/** Lines of a quote with their total. An empty line is ignored. */
export default function Lines({ first }: { first: QuoteLine[] }) {
  const [lines, set] = useState(() => (first.length ? first : [{ label: "", amount: 0 }]).map((l, i) => ({ key: i, label: l.label, amount: l.amount ? String(l.amount / 100) : "" })));
  const change = (key: number, part: Partial<{ label: string; amount: string }>) => set(lines.map((l) => (l.key === key ? { ...l, ...part } : l)));
  const total = lines.reduce((sum, l) => sum + (Number(l.amount.replace(/\s/g, "").replace(",", ".")) || 0), 0);
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold">Ce qui est compris</legend>
      <ul className="flex flex-col gap-2">
        {lines.map((l, i) => (
          <li key={l.key} className="flex gap-2">
            <input name="line_label" value={l.label} onChange={(e) => change(l.key, { label: e.target.value })} aria-label={`Ligne ${i + 1}`} placeholder="Site vitrine, 5 pages" maxLength={160} dir="auto" className={`${BOX} min-w-0 flex-1`} />
            <input name="line_amount" value={l.amount} onChange={(e) => change(l.key, { amount: e.target.value })} aria-label={`Prix de la ligne ${i + 1}, en euros`} placeholder="0 €" inputMode="decimal" autoComplete="off" className={`${BOX} w-24 text-end tabular-nums`} />
            <button type="button" disabled={lines.length === 1} onClick={() => set(lines.filter((x) => x.key !== l.key))} aria-label={`Retirer la ligne ${i + 1}`} className="grid h-12 w-9 shrink-0 place-items-center rounded-xl text-ink/60 hover:bg-ink/10 hover:text-ink disabled:opacity-30">
              <Icon name="close" className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center justify-between gap-4 pe-11">
        <button type="button" disabled={lines.length >= MOST} onClick={() => set([...lines, { key: Date.now(), label: "", amount: "" }])} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink/80 hover:text-lime disabled:opacity-40">
          <Icon name="plus" className="size-4" /> Ajouter une ligne
        </button>
        <p className="font-semibold tabular-nums" aria-live="polite">
          Total {euro(Math.round(total * 100))}
        </p>
      </div>
    </fieldset>
  );
}
