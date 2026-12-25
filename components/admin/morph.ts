const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Larger than the window, so its shadow is not cut once it is open. */
const FULL = "inset(-90px round 110px)";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The window grows out of the button that opened it, or goes back into it. Nothing moves for people who asked for calm. */
export async function morph(win: HTMLElement, button: Element, back = false) {
  if (calm()) return;
  const from = button.getBoundingClientRect();
  const to = win.getBoundingClientRect();
  const small = `inset(${from.top - to.top}px ${to.right - from.right}px ${to.bottom - from.bottom}px ${from.left - to.left}px round ${from.height / 2}px)`;
  const frames = { clipPath: back ? [FULL, small] : [small, FULL], opacity: back ? [1, 0.9, 0] : [0.5, 1, 1] };
  await win.animate(frames, { duration: back ? 200 : 400, easing: EASE }).finished.catch(() => {});
}
