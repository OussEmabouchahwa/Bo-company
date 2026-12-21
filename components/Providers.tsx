"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

type Ctx = { go: (href: string) => void };
const TransitionCtx = createContext<Ctx>({ go: () => {} });
export const useTransition = () => useContext(TransitionCtx);

const prefersReduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Providers({ children, brand }: { children: React.ReactNode; brand: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const cover = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const [mounted, setMounted] = useState(false);

  /* ---------- smooth scroll ---------- */
  useEffect(() => {
    setMounted(true);
    document.documentElement.classList.add("js");
    gsap.registerPlugin(ScrollTrigger);
    if (prefersReduced()) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a") as HTMLAnchorElement | null;
      if (!a) return;
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("#") || href.length < 2) return;
      const el = document.querySelector(href);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, { offset: -10, duration: 1.4 });
      history.replaceState(null, "", href);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  /* ---------- scroll reveal ---------- */
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-split]"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [pathname]);

  /* ---------- page transition ---------- */
  const go = useCallback(
    (href: string) => {
      if (busy.current) return;
      const samePage = href.split("#")[0] === pathname && !href.includes("#");
      if (samePage || prefersReduced() || !cover.current) {
        router.push(href);
        return;
      }
      busy.current = true;
      gsap.set(cover.current, { yPercent: 100, display: "grid" });
      gsap.to(cover.current, {
        yPercent: 0,
        duration: 0.7,
        ease: "expo.inOut",
        onComplete: () => router.push(href),
      });
    },
    [pathname, router],
  );

  useEffect(() => {
    if (!busy.current || !cover.current) return;
    const hash = window.location.hash;
    const target = hash ? document.querySelector(hash) : null;
    if (target) {
      window.__lenis?.scrollTo(target as HTMLElement, { immediate: true, offset: -10 });
      target.scrollIntoView({ behavior: "auto" });
    } else {
      window.__lenis?.scrollTo(0, { immediate: true });
      window.scrollTo(0, 0);
    }
    gsap.to(cover.current, {
      yPercent: -100,
      duration: 0.9,
      delay: 0.15,
      ease: "expo.inOut",
      onComplete: () => {
        busy.current = false;
        if (cover.current) gsap.set(cover.current, { display: "none" });
      },
    });
  }, [pathname]);

  return (
    <TransitionCtx.Provider value={{ go }}>
      {children}
      <div ref={cover} aria-hidden className="fixed inset-0 z-[9000] hidden place-items-center bg-lime text-bg" style={{ display: "none" }}>
        <span className="display text-[clamp(3rem,10vw,9rem)]">{mounted ? brand : ""}</span>
      </div>
    </TransitionCtx.Provider>
  );
}
