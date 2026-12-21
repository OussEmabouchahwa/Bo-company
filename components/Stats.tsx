import Counter from "./Counter";
import type { Dict } from "@/content";

export default function Stats({ items }: { items: Dict["stats"] }) {
  return (
    <section className="wrap py-[clamp(70px,10vw,150px)]" aria-label="BO Studio in numbers">
      <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((s, i) => (
          <li key={i} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }}>
            <p className="display text-[clamp(3rem,6.2vw,6rem)] rtl:text-[clamp(2.2rem,4.4vw,4.4rem)]">
              <span dir={s.suffix === "+" ? "ltr" : undefined} className="chrome-text inline-block whitespace-nowrap">
                <Counter n={s.n} dec={s.dec} suffix={s.suffix} />
              </span>
            </p>
            <p className="mt-3 max-w-[16rem] text-mute">{s.label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
