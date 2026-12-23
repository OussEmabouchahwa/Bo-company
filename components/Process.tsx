import Split from "./Split";
import type { Dict } from "@/content";

export default function Process({ t, rtl }: { t: Dict["process"]; rtl: boolean }) {
  return (
    <section className="wrap py-[clamp(60px,8vw,130px)]" aria-labelledby="process-title">
      <h2 id="process-title" className="display mb-12 text-[clamp(2rem,5vw,4.6rem)]">
        <Split text={t.title} rtl={rtl} />
      </h2>
      <ol className="grid gap-px overflow-hidden rounded-3xl bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
        {t.steps.map((s, i) => (
          <li key={s.t} className="group relative bg-bg p-7 transition-colors duration-500 hover:bg-lime hover:text-bg lg:min-h-[300px] lg:p-9" data-reveal style={{ ["--d" as string]: `${i * 90}ms` }}>
            <span className="display text-[clamp(3rem,6vw,5.4rem)] text-lime transition-colors group-hover:text-bg">{i + 1}</span>
            <h3 className="display mt-10 text-[1.5rem] lg:text-[min(1.8vw,2rem)]">{s.t}</h3>
            <p className="mt-3 text-mute transition-colors group-hover:text-bg/80">{s.d}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
