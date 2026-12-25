"use client";

import { useLayoutEffect, useRef } from "react";
import { cx } from "@/lib/utils";

/**
 * The light behind the active item of a menu. Put it first in a `relative` box whose items carry aria-current or
 * aria-pressed. It slides to the next item and stretches on the way, like a drop: the front edge leaves before the back one.
 * `active` is only there to move it again when the choice changes.
 */
export default function Drop({ active, className }: { active: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const drop = ref.current!;
    const box = drop.parentElement!;
    const place = (slide: boolean) => {
      const item = box.querySelector<HTMLElement>('[aria-current="page"], [aria-pressed="true"]');
      drop.style.opacity = item ? "1" : "0";
      if (!item) return;
      const [left, top] = [item.offsetLeft, item.offsetTop];
      const back = left < drop.offsetLeft || top < drop.offsetTop;
      const [lead, follow] = ["0.24s", "0.42s"];
      // inset is top right bottom left: going back, top and left lead
      drop.style.transitionDuration = slide && drop.dataset.placed ? (back ? [lead, follow, follow, lead] : [follow, lead, lead, follow]).join() : "0s";
      drop.style.top = `${top}px`;
      drop.style.left = `${left}px`;
      drop.style.right = `${box.clientWidth - left - item.offsetWidth}px`;
      drop.style.bottom = `${box.scrollHeight - top - item.offsetHeight}px`;
      drop.dataset.placed = "1";
    };
    place(true);
    const resize = new ResizeObserver(() => place(false));
    resize.observe(box);
    return () => resize.disconnect();
  }, [active]);
  return <span ref={ref} aria-hidden className={cx("drop pointer-events-none absolute", className)} />;
}
