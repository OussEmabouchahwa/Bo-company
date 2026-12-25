import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import Logo from "@/components/Logo";
import { OFFERS } from "@/lib/admin/offers";
import { cx } from "@/lib/utils";
import Drop from "./Drop";

/** Small pieces shared by the admin pages. No state here: what moves is in forms.tsx. */

export const PANEL = "glass p-5 md:p-7";
/** One figure of a strip of four: hairlines between them, never around. */
export const CELL = "relative flex flex-col border-ink/10 p-4 transition-colors odd:border-e hover:bg-ink/[0.04] first:rounded-ss-[28px] last:rounded-ee-[28px] md:p-6 xl:border-e xl:last:border-e-0 max-xl:[&:nth-child(n+3)]:border-t";
export const PILL = "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors lg:min-h-10";
export const QUIET = `${PILL} border-ink/25 bg-black/40 hover:border-ink`;

const ICONS = {
  home: "M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z",
  inbox: "M4 13h4.5l1.5 2.5h4l1.5-2.5H20M4 13v6h16v-6M4 13l3-8h10l3 8",
  board: "M4 5h4.5v14H4zM9.75 5h4.5v9h-4.5zM15.5 5H20v11.5h-4.5z",
  people: "M9 11.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5zM3 19c.5-3.2 2.8-4.75 6-4.75s5.5 1.55 6 4.75M16 5.3a3.25 3.25 0 0 1 0 5.9M17.5 14.6c2 .6 3.2 2.1 3.5 4.4",
  money: "M3.5 6.5h17v11h-17zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM6.5 9.5v5M17.5 9.5v5",
  gear: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5zM9 19.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5z",
  out: "M14 5H5v14h9M10.5 12H20M16.5 8.5 20 12l-3.5 3.5",
  plus: "M12 5v14M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  next: "M5 12h14M13 6l6 6-6 6",
  back: "M19 12H5M11 6l-6 6 6 6",
  check: "M5 12.5 10 17.5 19.5 7",
  alert: "M12 8v5M12 16.2v.1M12 3.5 21.5 20h-19z",
  chat: "M4 19.5 5.2 15.5A7.75 7.75 0 1 1 8.3 18.5z",
  mail: "M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5",
  file: "M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14",
  bell: "M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15zM10 21h4",
  side: "M4 5h16v14H4zM9.5 5v14",
  doc: "M6 3.5h8l4 4V20.5H6zM14 3.5v4h4M9 12h6M9 16h4",
  chart: "M4 20h16M7 20v-6M12 20V5M17 20v-9",
  undo: "M9 7H15a5 5 0 0 1 0 10H8M9 7l-3.5 0M9 3.5 5.5 7 9 10.5",
  copy: "M9 9h11v11H9zM15 9V4H4v11h5",
  print: "M7 8V4h10v4M7 17H4V8h16v9h-3M7 14h10v6H7z",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.8-4 3.5-6 7.5-6s6.7 2 7.5 6",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20 20",
};
export type IconName = keyof typeof ICONS;

/** 20 px unless the class gives another size. */
export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("shrink-0", !/\bsize-/.test(className) && "size-5", className)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Same lockup as the header of the site. `short`: only the mark stays. */
export function Brand({ href, dark, short }: { href: string; dark?: boolean; short?: boolean }) {
  return (
    <Link href={href} className="flex min-h-11 w-fit items-center gap-3" aria-label="BO Studio">
      <Logo className="h-[22px] w-auto" />
      <span className={cx("text-[0.78rem] font-bold tracking-[0.18em] transition-opacity duration-200", short && "opacity-0")}>
        STUDIO<sup className={cx("ms-0.5", !dark && "text-lime")}>®</sup>
      </span>
    </Link>
  );
}

export function PageHead({ title, sub, back, children }: { title: string; sub?: ReactNode; back?: { href: string; label: string }; children?: ReactNode }) {
  return (
    <header className="halo mb-6 lg:mb-8">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink/70 hover:text-ink">
          <Icon name="back" className="size-4" /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="display text-left text-[clamp(1.45rem,1rem+1.9vw,2.4rem)] !leading-[1.08] [overflow-wrap:anywhere]" dir="auto">
            {title}
          </h1>
          {sub && <p className="mt-2 text-ink/70">{sub}</p>}
        </div>
        {children && <div className="flex flex-wrap gap-2 [text-shadow:none]">{children}</div>}
      </div>
    </header>
  );
}

/** lime: waits for you. alert: late. plain: everything else. The word always says it too. */
export function Chip({ tone = "plain", icon, children }: { tone?: "lime" | "alert" | "plain"; icon?: IconName; children: ReactNode }) {
  return (
    <span className={cx("inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold", tone === "lime" && "bg-lime text-bg", tone === "alert" && "bg-ink text-bg", tone === "plain" && "border border-ink/25 text-ink/75")}>
      {(icon || tone === "alert") && <Icon name={icon ?? "alert"} className="size-3.5" />}
      {children}
    </span>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/20 px-5 py-10 text-center">
      <p className="font-semibold">{title}</p>
      {children && <p className="mx-auto mt-2 max-w-md text-sm text-ink/70">{children}</p>}
    </div>
  );
}

/** Label above value, on two columns when there is room. Empty values are left out. */
export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
      {items.map(
        ([label, value]) =>
          value && (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-ink/60">{label}</dt>
              <dd className="mt-0.5 [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ),
      )}
    </dl>
  );
}

/** Row of filters. The count is hidden when there is none. */
export function Filters({ label, items }: { label: string; items: { href: string; label: string; count?: number; active: boolean }[] }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <div className="glass relative flex w-max rounded-full! p-1.5">
        <Drop active={items.find((f) => f.active)?.href ?? ""} className="rounded-full bg-ink" />
        {items.map((f) => (
          <Link key={f.href} href={f.href} scroll={false} aria-current={f.active ? "page" : undefined} className={cx("relative flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-300 lg:min-h-10", f.active ? "text-bg" : "text-ink/75 hover:text-ink")}>
            {f.label}
            {!!f.count && <span className="tabular-nums opacity-80">{f.count}</span>}
          </Link>
        ))}
      </div>
    </nav>
  );
}

/** Plain GET form: the search is in the address, so it survives a reload. */
export function SearchBox({ action, value, label, placeholder, keep }: { action: string; value: string; label: string; placeholder: string; keep?: Record<string, string | null> }) {
  return (
    <form action={action} role="search" className="relative xl:w-80">
      {Object.entries(keep ?? {}).map(([name, kept]) => kept && <input key={name} type="hidden" name={name} value={kept} />)}
      <Icon name="search" className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-ink/60" />
      <input type="search" name="q" defaultValue={value} placeholder={placeholder} aria-label={label} className="h-12 w-full rounded-full border border-ink/20 bg-black/40 pe-4 ps-11 text-base outline-none placeholder:text-mute focus:border-lime lg:text-[15px]" />
    </form>
  );
}

/* ---------- form fields ---------- */

const BOX = "w-full rounded-xl border border-ink/20 bg-black/40 px-4 text-base text-ink outline-none transition-colors placeholder:text-mute hover:border-ink/40 focus:border-lime lg:text-[15px]";

function Label({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-ink/60">{hint}</span>}
    </label>
  );
}

type Named = { label: string; hint?: string };

export function Field({ label, hint, ...props }: Named & ComponentProps<"input">) {
  return (
    <Label label={label} hint={hint}>
      <input {...props} className={cx(BOX, "h-12")} />
    </Label>
  );
}

export const Money = (props: Named & ComponentProps<"input">) => <Field inputMode="decimal" autoComplete="off" placeholder="150" {...props} />;

export function Area({ label, hint, ...props }: Named & ComponentProps<"textarea">) {
  return (
    <Label label={label} hint={hint}>
      <textarea rows={3} dir="auto" {...props} className={cx(BOX, "resize-y py-3")} />
    </Label>
  );
}

export function Select({ label, hint, children, ...props }: Named & ComponentProps<"select">) {
  return (
    <Label label={label} hint={hint}>
      <span className="relative block">
        <select {...props} className={cx(BOX, "h-12 cursor-pointer appearance-none truncate pe-11")}>
          {children}
        </select>
        <Icon name="next" className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 rotate-90 text-ink/60" />
      </span>
    </Label>
  );
}

/** One list for the service and the package: "video:reel", or "video:" for a made-to-measure job. */
export function OfferSelect(props: { defaultValue?: string }) {
  return (
    <Select label="Formule" name="offer" {...props}>
      {OFFERS.map((o) => (
        <optgroup key={o.service} label={o.name}>
          {o.rows.map((row) => (
            <option key={row.id} value={`${o.service}:${row.id}`}>
              {row.name} · {row.from ? "dès " : ""}
              {row.price} €{row.monthly ? " / mois" : ""}
            </option>
          ))}
          <option value={`${o.service}:`}>{o.name} sur mesure</option>
        </optgroup>
      ))}
    </Select>
  );
}
