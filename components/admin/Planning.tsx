import Link from "next/link";
import { clip, monday } from "@/lib/admin/agenda";
import type { Project } from "@/lib/admin/data";
import { addDays, daysBetween, relativeDay, shortDay } from "@/lib/admin/format";
import { PROJECT_STATUS, type ProjectStatus } from "@/lib/admin/offers";
import { cx } from "@/lib/utils";

const WEEKS = 6;
const DAYS = WEEKS * 7;
const COLUMNS = "grid grid-cols-1 lg:grid-cols-[minmax(200px,250px)_1fr] lg:gap-x-5";
const LOOK: Record<ProjectStatus, string> = { todo: "ring-1 ring-inset ring-ink/45 text-ink/80", doing: "bg-ink text-bg", review: "bg-ink/35 text-ink", done: "" };

/** Deliveries on the timeline of an editing software: one track per project, the lime playhead is today. */
export default function Planning({ projects, day }: { projects: Project[]; day: string }) {
  const from = addDays(monday(day), -7);
  const tracks = projects.flatMap((p) => {
    const at = p.due_on ? clip({ start_on: p.start_on, due_on: p.due_on }, from, DAYS, day) : null;
    return at ? [{ ...p, due_on: p.due_on!, at }] : [];
  });
  if (!tracks.length) return <p className="mt-5 text-sm text-ink/70">Aucune livraison prévue sur les six prochaines semaines. Donnez une date de livraison à un projet pour le voir ici.</p>;

  return (
    <div className="relative mt-6">
      <div className={COLUMNS} aria-hidden>
        <div className="relative h-8 lg:col-start-2 border-b border-ink/15 text-xs text-ink/65">
          {Array.from({ length: WEEKS }, (_, i) => (
            <span key={i} className="absolute inset-y-0 border-s border-ink/15 ps-1.5 sm:ps-2" style={{ insetInlineStart: `${(i / WEEKS) * 100}%` }}>
              {shortDay(addDays(from, i * 7))}
            </span>
          ))}
        </div>
      </div>
      <ul className="py-2">
        {tracks.map((p) => (
          <li key={p.id} className={cx(COLUMNS, "group relative items-center rounded-lg py-2 hover:bg-ink/[0.04]")}>
            <p className="z-10 flex min-w-0 items-baseline justify-between gap-3 bg-panel pb-1.5 text-sm lg:block lg:bg-transparent lg:pb-0">
              <Link href={`/admin/projets/${p.id}`} className="block truncate font-semibold after:absolute after:inset-0">
                {p.title}
              </Link>
              <span className={cx("block shrink-0 truncate", p.due_on < day ? "font-semibold text-ink" : "text-ink/65")}>
                {p.due_on < day ? "En retard" : "Livraison"} · {relativeDay(p.due_on)}
              </span>
            </p>
            <span className="relative block h-7">
              {p.at.width > 0 && (
                <span className={cx("absolute inset-y-0 overflow-hidden rounded-md @container", LOOK[p.status])} style={{ insetInlineStart: `${p.at.start}%`, width: `${p.at.width}%` }}>
                  <span className="hidden truncate px-2 text-xs font-semibold leading-7 @min-[6.2rem]:block">{PROJECT_STATUS[p.status]}</span>
                </span>
              )}
              {p.at.late > 0 && <span className="hatch absolute inset-y-0 rounded-e-md opacity-60" style={{ insetInlineStart: `${p.at.start + p.at.width}%`, width: `${p.at.late}%` }} />}
            </span>
          </li>
        ))}
      </ul>
      <div className={cx(COLUMNS, "pointer-events-none absolute inset-0")} aria-hidden>
        <div className="relative h-full lg:col-start-2">
          <span className="playhead absolute inset-y-0 w-0.5 -translate-x-1/2 bg-lime" style={{ insetInlineStart: `${(daysBetween(from, day) / DAYS) * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
