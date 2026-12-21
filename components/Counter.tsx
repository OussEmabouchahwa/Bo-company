"use client";

import { useEffect, useRef, useState } from "react";

export default function Counter({ n, dec = 0, suffix = "" }: { n: number; dec?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(n);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setV(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1600);
        setV(n * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [n]);
  return (
    <span ref={ref} className="tabular-nums">
      {v.toLocaleString("en", { minimumFractionDigits: dec, maximumFractionDigits: dec })}
      {suffix}
    </span>
  );
}
