export default function Marquee({ items }: { items: string[] }) {
  const row = (
    <ul className="flex shrink-0 items-center" aria-hidden>
      {items.map((w, i) => (
        <li key={i} className="flex items-center">
          <span className={`display whitespace-nowrap px-8 text-[clamp(2.4rem,6.5vw,6rem)] ${i % 2 ? "text-mute/60" : ""}`}>{w}</span>
          <span className="text-[clamp(1.6rem,3vw,2.6rem)] text-lime">✦</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="overflow-hidden border-y border-ink/10 py-6" role="presentation">
      <div className="marquee" style={{ ["--dur" as string]: "42s" }}>
        {row}
        {row}
      </div>
      <p className="sr-only">{items.join(", ")}</p>
    </div>
  );
}
