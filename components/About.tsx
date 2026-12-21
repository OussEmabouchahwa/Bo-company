import Split from "./Split";
import type { Dict } from "@/content";

export default function About({ t, rtl }: { t: Dict["about"]; rtl: boolean }) {
  return (
    <section className="wrap py-[clamp(70px,10vw,160px)]" aria-labelledby="about-title">
      <div className="grid gap-12 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <h2 id="about-title" className="display text-[clamp(2.2rem,5.4vw,5.2rem)] !leading-[1]">
            <Split text={t.title} rtl={rtl} />
          </h2>
          <p className="mt-10 max-w-2xl text-[1.12rem] text-ink/85" data-reveal>
            {t.p}
          </p>
          <p className="label mt-8 text-mute" data-reveal>
            {t.langs}
          </p>
        </div>
        <div data-reveal>
          <h3 className="label mb-5 text-lime">{t.expTitle}</h3>
          <ul>
            {t.exp.map((e) => (
              <li key={e.name} className="border-t border-ink/15 py-4">
                <p className="display text-[1.15rem] !leading-tight">{e.name}</p>
                <p className="mt-1 text-sm text-mute">{e.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
