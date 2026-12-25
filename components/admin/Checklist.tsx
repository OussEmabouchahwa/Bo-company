"use client";

import { startTransition, useOptimistic } from "react";
import { addStep, addUsualSteps, removeStep, toggleStep } from "@/lib/admin/actions";
import type { Step } from "@/lib/admin/data";
import { cx } from "@/lib/utils";
import { ActionButton, InlineForm } from "./forms";
import { Icon, QUIET } from "./ui";

/** Steps of a project: one press ticks a step, at once on the screen and then on the server. */
export default function Checklist({ project, steps }: { project: number; steps: Step[] }) {
  const [shown, tick] = useOptimistic(steps, (list, id: number) => list.map((s) => (s.id === id ? { ...s, done_at: s.done_at ? null : 1 } : s)));
  const done = shown.filter((s) => s.done_at).length;
  const toggle = (s: Step) =>
    startTransition(async () => {
      tick(s.id);
      const fd = new FormData();
      fd.set("id", String(s.id));
      fd.set("done", s.done_at ? "0" : "1");
      await toggleStep(null, fd);
    });
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-semibold">Étapes du travail</h2>
        {shown.length > 0 && (
          <p className="text-sm tabular-nums text-ink/70">
            {done} sur {shown.length}
          </p>
        )}
      </div>
      {shown.length > 0 ? (
        <>
          <div className="mt-4 flex gap-1" aria-hidden>
            {shown.map((s, i) => (
              <span key={s.id} className={cx("h-1.5 flex-1 rounded-full transition-colors duration-300", i < done ? "bg-lime" : "bg-ink/15")} />
            ))}
          </div>
          <ul className="mt-3">
            {shown.map((s) => (
              <li key={s.id} className="group flex items-center gap-1 border-b border-ink/10 last:border-0">
                <label className="flex min-h-12 min-w-0 flex-1 cursor-pointer items-center gap-3.5 py-2">
                  <input type="checkbox" checked={!!s.done_at} onChange={() => toggle(s)} className="peer sr-only" />
                  <span className="grid size-6 shrink-0 place-items-center rounded-lg border border-ink/35 text-transparent transition-colors duration-200 peer-checked:border-lime peer-checked:bg-lime peer-checked:text-bg peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-lime">
                    <Icon name="check" className="size-4" />
                  </span>
                  <span className={cx("min-w-0 transition-colors duration-200 [overflow-wrap:anywhere]", s.done_at ? "text-ink/55 line-through decoration-ink/40" : "")}>{s.label}</span>
                </label>
                <ActionButton action={removeStep} values={{ id: s.id }} look="grid size-11 shrink-0 place-items-center rounded-full text-ink/45 transition-opacity hover:bg-ink/10 hover:text-ink lg:opacity-0 lg:focus-visible:opacity-100 lg:group-hover:opacity-100" name={`Retirer « ${s.label} »`}>
                  <Icon name="close" className="size-4" />
                </ActionButton>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="mt-4">
          <p className="mb-4 text-ink/70">Aucune étape. Prenez celles que vous suivez d'habitude, ou écrivez les vôtres.</p>
          <ActionButton action={addUsualSteps} values={{ id: project }} look={QUIET}>
            Ajouter les étapes habituelles
          </ActionButton>
        </div>
      )}
      <InlineForm action={addStep} values={{ project }} name="label" label="Nouvelle étape" button="Ajouter" />
    </>
  );
}
