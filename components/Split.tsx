import { cx } from "@/lib/utils";

/**
 * Headline whose letters rise out of a mask when it scrolls into view.
 * Arabic is split by words only (splitting letters would break the joined script).
 */
export default function Split({ text, as: Tag = "span", className, rtl = false, base = 0 }: { text: string; as?: "span" | "h1" | "h2" | "h3" | "p"; className?: string; rtl?: boolean; base?: number }) {
  const words = text.split(" ");
  let i = 0;
  return (
    <Tag data-split className={cx("split", rtl && "words", className)} style={{ ["--base" as string]: `${base}ms` }} aria-label={text}>
      {words.map((w, wi) => (
        <span key={wi} className="w" aria-hidden>
          {rtl ? (
            <span className="wi" style={{ ["--i" as string]: i++ * 2 }}>
              {w}
            </span>
          ) : (
            Array.from(w).map((c, ci) => (
              <span key={ci} className="ch" style={{ ["--i" as string]: i++ }}>
                {c}
              </span>
            ))
          )}
          {wi < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
}
