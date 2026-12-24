"use client";

import { createContext, startTransition, useActionState, useCallback, useContext, useId, useOptimistic, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import type { State } from "@/lib/admin/parse";
import { cx } from "@/lib/utils";
import { Icon, PILL, type IconName } from "./ui";

type Action = (state: State, fd: FormData) => Promise<State>;

/** Closes the sheet a form sits in. */
const SheetContext = createContext<(() => void) | null>(null);

/** A button that opens a form in a native dialog: focus stays inside and Escape closes it. */
export function Sheet({ label, title, icon, look = "btn btn-lime btn-sm", children }: { label: string; title: string; icon?: IconName; look?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const close = useCallback(() => ref.current?.close(), []);
  return (
    <>
      <button type="button" className={look} onClick={() => ref.current?.showModal()}>
        {icon && <Icon name={icon} className="size-4" />} {label}
      </button>
      <dialog ref={ref} className="sheet text-start" aria-labelledby={heading} onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 id={heading} className="text-xl font-bold">
              {title}
            </h2>
            <button type="button" onClick={close} aria-label="Fermer" className="-me-2 grid size-11 place-items-center rounded-full text-ink/70 hover:bg-ink/10 hover:text-ink">
              <Icon name="close" />
            </button>
          </div>
          <SheetContext value={close}>{children}</SheetContext>
        </div>
      </dialog>
    </>
  );
}

/**
 * Sends a form to a server action and shows its answer under it.
 * onSubmit is used because React empties a form after `action`, even when the server refused it: the text typed would be lost.
 * Once saved, a form in a sheet is emptied and its sheet closed. A form that edits something gets a `key` made of the saved
 * values, so it starts again from them: a list (<select>) would otherwise go back to the value it had when the page opened.
 * `meanwhile` shows the expected result while the server works.
 */
function useForm(action: Action, { meanwhile, empty }: { meanwhile?: (fd: FormData) => void; empty?: boolean } = {}) {
  const close = useContext(SheetContext);
  const ref = useRef<HTMLFormElement>(null);
  const [state, run, pending] = useActionState(async (previous: State, fd: FormData) => {
    const next = await action(previous, fd);
    if (next?.ok) {
      if (close || empty) ref.current?.reset();
      close?.();
    }
    return next;
  }, null);
  const onSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget, e.nativeEvent.submitter);
    startTransition(() => {
      meanwhile?.(fd);
      run(fd);
    });
  };
  return { state, pending, form: { ref, action: run, onSubmit } };
}

/** `empty`: clears the fields once saved, for passwords. */
export function Form({ action, submit, children, look = "btn-lime", empty }: { action: Action; submit: string; children: ReactNode; look?: string; empty?: boolean }) {
  const { state, pending, form } = useForm(action, { empty });
  return (
    <form {...form} className="flex flex-col gap-5">
      {children}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-1">
        <button className={cx("btn btn-sm", look)} disabled={pending}>
          {pending ? "Un instant…" : submit}
        </button>
        <Answer state={pending ? null : state} />
      </div>
    </form>
  );
}

function Answer({ state }: { state: State }) {
  return (
    <p role="status" className="text-sm font-semibold empty:hidden">
      {state && (
        <span className="inline-flex items-start gap-2">
          <Icon name={state.error ? "alert" : "check"} className={cx("mt-0.5 size-4", !state.error && "text-lime")} />
          {state.error ?? state.ok}
        </span>
      )}
    </p>
  );
}

/** One button that does one thing. With `confirm`, the first press only asks. */
export function ActionButton({ action, values, icon, confirm, look = `${PILL} border-ink/25 hover:border-ink`, children }: { action: Action; values?: Record<string, string | number>; icon?: IconName; confirm?: string; look?: string; children: ReactNode }) {
  const { state, pending, form } = useForm(action);
  const [asked, setAsked] = useState(false);
  return (
    <form {...form} className="contents">
      {Object.entries(values ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button
        disabled={pending}
        className={cx(look, asked && "!border-ink !bg-ink !text-bg")}
        onBlur={() => setAsked(false)}
        onClick={(e) => {
          if (!confirm || asked) return;
          e.preventDefault();
          setAsked(true);
        }}
      >
        {icon && <Icon name={icon} className="size-4" />}
        <span aria-live="polite">{asked ? confirm : children}</span>
      </button>
      {state?.error && <Answer state={state} />}
    </form>
  );
}

/** The steps of a request or a project, as buttons: one press changes the step. */
export function Steps({ action, id, steps, current, label }: { action: Action; id: number; steps: Record<string, string>; current: string; label: string }) {
  const [shown, show] = useOptimistic(current);
  const { form } = useForm(action, { meanwhile: (fd) => show(String(fd.get("status"))) });
  return (
    <form {...form} role="group" aria-label={label} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
      <input type="hidden" name="id" value={id} />
      {Object.entries(steps).map(([value, name]) => (
        <button key={value} name="status" value={value} aria-pressed={value === shown} className={cx(PILL, value === shown ? "border-lime bg-lime text-bg" : "border-ink/25 hover:border-lime")}>
          {name}
        </button>
      ))}
    </form>
  );
}
