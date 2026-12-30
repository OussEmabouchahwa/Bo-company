"use client";

import { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { BASE } from "@/lib/site";
import { cx } from "@/lib/utils";

/**
 * Muted looping video that loads when it is near the screen, plays while visible and pauses off screen.
 * Its first picture waits too: a browser fetches every `poster` of a page at once, even far below.
 * With `sound`, a tap toggles the sound (used for reels).
 */
export default function AutoVideo({ src, poster, className, sound = false, soundOn = "Sound on", soundOff = "Tap for sound", fit = "cover" }: { src: string; poster?: string; className?: string; sound?: boolean; soundOn?: string; soundOff?: string; fit?: "cover" | "contain" }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      v.src = BASE + src;
      v.load();
    };
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            load();
            if (!reduce) v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: "300px 0px", threshold: 0.15 },
    );
    io.observe(v);
    const soon = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "900px 0px" });
    soon.observe(v);
    return () => {
      io.disconnect();
      soon.disconnect();
    };
  }, [src]);

  return (
    <div className={cx("overflow-hidden", !className?.includes("absolute") && "relative", className)}>
      <video
        ref={ref}
        muted
        loop
        playsInline
        preload="none"
        poster={poster && near ? getImageProps({ src: poster, alt: "", width: 414, height: 736 }).props.src : undefined}
        onLoadedData={() => setReady(true)}
        className={cx("h-full w-full transition-opacity duration-700", fit === "cover" ? "object-cover" : "object-contain", poster || ready ? "opacity-100" : "opacity-0")}
      />
      {sound && (
        <button
          type="button"
          onClick={() => {
            const v = ref.current;
            if (!v) return;
            v.muted = on;
            setOn(!on);
            v.play().catch(() => {});
          }}
          aria-pressed={on}
          className="label absolute bottom-3 start-3 end-3 z-10 w-fit rounded-full bg-bg/70 px-3 min-h-11 text-ink backdrop-blur"
        >
          {on ? soundOn : soundOff}
        </button>
      )}
    </div>
  );
}
