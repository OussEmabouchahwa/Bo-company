"use client";

import { createContext, startTransition, useActionState, useCallback, useContext, useId, useOptimistic, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import type { State } from "@/lib/admin/parse";
import { cx } from "@/lib/utils";
import Drop from "./Drop";
import { openSheet, toast } from "./bus";
import { Icon, PILL, type IconName } from "./ui";

type Action = (state: State, fd: FormData) => Promise<State>;

/** Closes the sheet a form sits in. */
const SheetContext = createContext<(() => void) | null>(null);

/**
 * A form in a native dialog: focus stays inside and Escape closes it. With `label` it comes with its button, with `id`
 * it is opened from elsewhere by openSheet().
 */
export function Sheet({ id, label, title, icon, look = "btn btn-lime btn-sm", children }: { id?: string; label?: string; title: string; icon?: IconName; look?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const close = useCallback(() => ref.current?.close(), []);
  return (
    <>
      {label && (
        <button type="button" className={look} onClick={() => openSheet(ref.current)}>
          {icon && <Icon name={icon} className="size-4" />} {label}
        </button>
      )}
      <dialog ref={ref} id={id} className="sheet glass text-start" aria-labelledby={heading} onClick={(e) => e.target === e.currentTarget && close()}>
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
function useForm(action: Action, { meanwhile, empty, said }: { meanwhile?: (fd: FormData) => void; empty?: boolean; said?: (text: string) => void } = {}) {
  const close = useContext(SheetContext);
  const ref = useRef<HTMLFormElement>(null);
  const [state, run, pending] = useActionState(async (previous: State, fd: FormData) => {
    const next = await action(previous, fd);
    if (next?.ok) {
      if (close || empty) ref.current?.reset();
      if (close && !said) toast({ text: next.ok });
      said?.(next.ok);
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

/** Opens a form kept in the layout. */
export function OpenSheet({ sheet, look = "btn btn-lime btn-sm", children }: { sheet: string; look?: string; children: ReactNode }) {
  return (
    <button type="button" className={look} onClick={() => openSheet(sheet)}>
      <Icon name="plus" className="size-4" /> {children}
    </button>
  );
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

type Values = Record<string, string | number>;
const fields = (values: Values) => {
  const fd = new FormData();
  for (const [name, value] of Object.entries(values)) fd.set(name, String(value));
  return fd;
};

/** Says what was done at the bottom of the screen, with a button to take it back. */
export const sayWithUndo = (text: string, undo?: { action: Action; values: Values }) => toast({ text, undo: undo && (() => startTransition(async () => void (await undo.action(null, fields(undo.values))))) });

/** One button that does one thing. With `confirm`, the first press only asks. With `undo`, a message offers to take it back. */
export function ActionButton({ action, values, icon, confirm, undo, name, look = `${PILL} border-ink/25 hover:border-ink`, children }: { /** read aloud when the button is only an icon */ name?: string; action: Action; values?: Values; icon?: IconName; confirm?: string; undo?: { action: Action; values: Values }; look?: string; children: ReactNode }) {
  const { state, pending, form } = useForm(action, { said: undo && ((text) => sayWithUndo(text, undo)) });
  const [asked, setAsked] = useState(false);
  return (
    <form {...form} className="contents">
      {Object.entries(values ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button
        disabled={pending}
        aria-label={name}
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

/** One field and its button on a line, emptied after each addition. */
export function InlineForm({ action, values, name, label, button }: { action: Action; values: Values; name: string; label: string; button: string }) {
  const { state, pending, form } = useForm(action, { empty: true });
  return (
    <form {...form} className="mt-4">
      {Object.entries(values).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <div className="flex gap-2">
        <input name={name} required maxLength={120} aria-label={label} placeholder={label} autoComplete="off" dir="auto" className="h-11 min-w-0 flex-1 rounded-full border border-ink/20 bg-black/40 px-4 text-base outline-none placeholder:text-mute hover:border-ink/40 focus:border-lime lg:text-[15px]" />
        <button disabled={pending} className={`${PILL} border-ink/25 hover:border-ink`}>
          {button}
        </button>
      </div>
      {state?.error && <Answer state={state} />}
    </form>
  );
}

/** The stages of a request or a project, as buttons: one press changes the stage, and a message lets you take it back. */
export function Steps({ action, id, steps, current, label }: { action: Action; id: number; steps: Record<string, string>; current: string; label: string }) {
  const [shown, show] = useOptimistic(current);
  const { form } = useForm(action, { meanwhile: (fd) => show(String(fd.get("status"))), said: (text) => sayWithUndo(text, { action, values: { id, status: current } }) });
  return (
    <form {...form} role="group" aria-label={label} className="no-scrollbar -mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <input type="hidden" name="id" value={id} />
      <div className="glass relative flex w-max rounded-full! p-1.5">
        <Drop active={shown} className="rounded-full bg-lime" />
        {Object.entries(steps).map(([value, name]) => (
          <button key={value} name="status" value={value} aria-pressed={value === shown} className={cx("relative min-h-11 shrink-0 rounded-full px-5 text-sm font-semibold transition-colors duration-300", value === shown ? "text-bg" : "text-ink/75 hover:text-ink")}>
            {name}
          </button>
        ))}
      </div>
    </form>
  );
}
