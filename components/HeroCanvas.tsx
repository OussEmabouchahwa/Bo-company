"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const Scene = dynamic(() => import("./HeroScene"), { ssr: false });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Loads the 3D scene after first paint, only when WebGL works, lighter on small computers, paused off screen.
 * Phones get a picture of the same object: the scene costs them 264 KB and two seconds without an answer to the finger.
 */
export default function HeroCanvas() {
  const box = useRef<HTMLDivElement>(null);
  const [ok, setOk] = useState(false);
  const [active, setActive] = useState(true);
  const [light, setLight] = useState(false);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (window.matchMedia("(max-width: 820px)").matches) return;
    setLight((navigator.hardwareConcurrency ?? 8) <= 4);
    const start = () => setOk(hasWebGL());
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }).requestIdleCallback;
    const id = ric ? ric(start, { timeout: 600 }) : window.setTimeout(start, 200);
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 });
    if (box.current) io.observe(box.current);
    return () => {
      io.disconnect();
      const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback as ((id: number) => void) | undefined;
      if (typeof ric === "function" && typeof cic === "function") cic(id);
      else clearTimeout(id);
    };
  }, []);

  return (
    <div ref={box} className="absolute inset-0 max-sm:opacity-40" aria-hidden>
      {/* shown until the 3D object is ready, and kept as the fallback without WebGL */}
      <div className="absolute inset-0 grid place-items-center">
        <div className="aspect-square w-[min(70vw,720px)] rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(circle, rgba(197,255,61,0.35), rgba(197,255,61,0) 62%)" }} />
      </div>
      <Image src="/img/hero-still.webp" alt="" width={669} height={731} sizes="80vw" className="fade absolute start-1/2 top-[46%] w-[82%] max-w-[560px] -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2 min-[821px]:hidden" />
      {ok && <Scene light={light} active={active} reduce={reduce} />}
    </div>
  );
}
