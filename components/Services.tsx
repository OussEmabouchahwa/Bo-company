"use client";

import { useState } from "react";
import Image from "next/image";
import AutoVideo from "./AutoVideo";
import MediaFrame from "./MediaFrame";
import TLink from "./TLink";
import Split from "./Split";
import type { Dict } from "@/content";
import { cx, pickPackage } from "@/lib/utils";

const MEDIA: Record<string, { type: "video" | "image"; src: string; poster?: string }> = {
  video: { type: "video", src: "/media/v/reel-05.mp4", poster: "/media/v/reel-05.jpg" },
  ai: { type: "video", src: "/media/agents/doctor.mp4", poster: "/media/agents/doctor.jpg" },
  web: { type: "image", src: "/img/site-01.jpg" },
  creative: { type: "image", src: "/img/poster-08.jpg" },
};
const TARGET: Record<string, string> = { video: "#pricing", ai: "#pricing", web: "#pricing", creative: "#contact" };

export default function Services({ t, rtl }: { t: Dict["services"]; rtl: boolean }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="services" className="wrap scroll-mt-10 py-[clamp(70px,10vw,160px)]" aria-labelledby="services-title">
      <div className="mb-14 grid gap-6 md:grid-cols-[1.4fr_1fr] md:items-end">
        <h2 id="services-title" className="display text-[clamp(2.2rem,5.2vw,5rem)]">
          <Split text={t.title} rtl={rtl} />
        </h2>
        <p className="max-w-md text-mute" data-reveal>
          {t.intro}
        </p>
      </div>

      <ul className="border-t border-ink/15">
        {t.items.map((s, i) => {
          const isOpen = open === i;
          const m = MEDIA[s.id];
          return (
            <li key={s.id} className="border-b border-ink/15" data-reveal style={{ ["--d" as string]: `${i * 70}ms` }} onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setOpen(i)}>
              <button type="button" onClick={() => setOpen(i)} aria-expanded={isOpen} aria-controls={`svc-${s.id}`} className="group flex w-full items-baseline gap-4 py-7 text-start md:gap-10 md:py-9">
                <span className="label w-6 shrink-0 sm:w-10 text-mute md:w-14">{String(i + 1).padStart(2, "0")}</span>
                <span className={cx("display min-w-0 text-[min(8.4vw,2.6rem)] md:text-[clamp(2.2rem,6vw,5.6rem)] transition-all duration-500", isOpen ? "text-lime" : "text-ink group-hover:text-lime")}>{s.name}</span>
                <span className="ms-auto hidden max-w-[16rem] shrink-0 text-end text-mute md:block">{s.line}</span>
                <span className={cx("ms-auto grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/25 text-xl transition-transform duration-500", isOpen && "rotate-45 border-lime text-lime")} aria-hidden>
                  +
                </span>
              </button>
              <div id={`svc-${s.id}`} className={cx("acc", isOpen && "open")}>
                <div>
                  <div className="grid gap-8 pb-10 md:grid-cols-[0.9fr_1.1fr] md:gap-14 md:ps-24">
                    <div className="flex flex-col justify-between gap-8">
                      <div>
                        <p className="mb-4 text-lg font-semibold md:hidden">{s.line}</p>
                        <p className="max-w-lg text-[1.05rem] text-ink/85">{s.desc}</p>
                        <ul className="mt-6 flex flex-wrap gap-2">
                          {s.tags.map((tag) => (
                            <li key={tag} className="label rounded-full border border-ink/20 px-3.5 py-2">
                              {tag}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <TLink
                        href={TARGET[s.id]}
                        onClick={() => {
                          if (s.id === "creative") pickPackage({ service: "creative" });
                        }}
                        className="btn btn-ghost self-start"
                      >
                        {s.cta} <span className="arrow">↘</span>
                      </TLink>
                    </div>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-panel md:aspect-[4/3]">
                      {s.id === "video" ? (
                        isOpen ? <MediaFrame kind="reel" src={m.src} poster={m.poster} /> : <Image src={m.poster!} alt="" fill sizes="50vw" className="object-cover" />
                      ) : m.type === "video" ? (
                        isOpen ? <AutoVideo src={m.src} poster={m.poster} className="h-full w-full" /> : <Image src={m.poster!} alt="" fill sizes="50vw" className="object-cover" />
                      ) : (
                        <MediaFrame kind="shot" src={m.src} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
