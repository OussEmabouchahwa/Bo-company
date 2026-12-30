"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Cursor({ viewLabel }: { viewLabel: string }) {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("cursor-on");
    const dx = gsap.quickTo(dot.current, "x", { duration: 0.08, ease: "power3" });
    const dy = gsap.quickTo(dot.current, "y", { duration: 0.08, ease: "power3" });
    const rx = gsap.quickTo(ring.current, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(ring.current, "y", { duration: 0.45, ease: "power3" });
    let shown = false;
    const move = (e: PointerEvent) => {
      if (!shown) {
        shown = true;
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY });
        gsap.to([dot.current, ring.current], { opacity: 1, duration: 0.3 });
      }
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };
    const over = (e: Event) => {
      const t = e.target as HTMLElement;
      const v = t.closest<HTMLElement>("[data-cursor]");
      const r = ring.current;
      if (!r) return; // the page is being replaced, the pointer moves before the clean-up
      r.classList.remove("view", "hover");
      if (v?.dataset.cursor === "view") {
        if (label.current) label.current.textContent = v.dataset.cursorLabel || viewLabel;
        r.classList.add("view");
      } else if (t.closest("a, button, input, textarea, select, label, [data-cursor]")) r.classList.add("hover");
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over, { passive: true });
    return () => {
      document.documentElement.classList.remove("cursor-on");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
    };
  }, [viewLabel]);

  return (
    <>
      <div ref={dot} className="cursor-dot" style={{ opacity: 0 }} aria-hidden />
      <div ref={ring} className="cursor-ring" style={{ opacity: 0 }} aria-hidden>
        <span ref={label}>{viewLabel}</span>
      </div>
    </>
  );
}
