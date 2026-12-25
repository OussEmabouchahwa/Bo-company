/** Short messages between parts of the admin that do not know each other. */

export type ToastDetail = { text: string; undo?: () => void };

export const toast = (detail: ToastDetail) => window.dispatchEvent(new CustomEvent("bo:toast", { detail }));

/** Opens a form, by itself or by its id in the layout. With a real keyboard the first field is ready to type in. */
export function openSheet(sheet: HTMLDialogElement | string | null) {
  const dialog = typeof sheet === "string" ? (document.getElementById(sheet) as HTMLDialogElement | null) : sheet;
  dialog?.showModal();
  if (matchMedia("(hover: hover)").matches) dialog?.querySelector<HTMLElement>("form input:not([type=hidden]), form select")?.focus();
}
