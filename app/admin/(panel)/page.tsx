import Link from "next/link";
import Income from "@/components/admin/Income";
import NewProject from "@/components/admin/NewProject";
import Planning from "@/components/admin/Planning";
import { LeadChip, NewLead } from "@/components/admin/leads";
import { Icon, PANEL, PageHead, QUIET, type IconName } from "@/components/admin/ui";
import { count, tasks } from "@/lib/admin/agenda";
import { getClients, getOverview } from "@/lib/admin/data";
import { addDays, ago, euro, longDay, monthName } from "@/lib/admin/format";
import { SERVICE, offerName } from "@/lib/admin/offers";
import { requireAdmin } from "@/lib/admin/session";
import { cx } from "@/lib/utils";

const TASK: Record<ReturnType<typeof tasks>[number]["kind"], { icon: IconName; path: string }> = {
  lead: { icon: "inbox", path: "demandes" },
  quote: { icon: "chat", path: "demandes" },
  delivery: { icon: "board", path: "projets" },
  payment: { icon: "money", path: "projets" },
  monthly: { icon: "money", path: "projets" },
};
const TASKS_SHOWN = 6;
const LEGEND = [
  ["À démarrer", "ring-1 ring-inset ring-ink/45"],
  ["En cours", "bg-ink"],
  ["En validation", "bg-ink/35"],
  ["Retard", "hatch opacity-60"],
];

export default async function HomePage() {
  const [admin, o, clients] = await Promise.all([requireAdmin(), getOverview(), getClients()]);
  const todo = tasks({ leads: o.waiting, projects: o.active, payments: o.unpaid }, Date.now(), o.day);
  const fresh = o.waiting.filter((l) => l.status === "new");
  const late = o.unpaid.filter((p) => p.late);
  const week = o.active.filter((p) => p.due_on && p.due_on >= o.day && p.due_on <= addDays(o.day, 7));
  const monthly = o.active.filter((p) => p.monthly);
  const running = o.active.filter((p) => p.status !== "todo");
  const sum = (list: { amount: number }[]) => list.reduce((n, p) => n + p.amount, 0);
  const months = o.income.map((m) => ({ ...m, name: monthName(m.month), short: monthName(m.month, "short"), amount: euro(m.total) }));
  const before = months[months.length - 2];
  const asked = o.asked.reduce((n, a) => n + a.n, 0);

  const stats = [
    { href: "/admin/demandes?statut=new", label: "Nouvelles demandes", value: String(fresh.length), note: fresh.length ? `La plus ancienne : ${ago(Math.min(...fresh.map((l) => l.created_at)))}` : "Tout a eu une réponse" },
    { href: "/admin/projets", label: "Projets en cours", value: String(running.length), note: week.length ? `${count(week.length, "livraison")} sous 7 jours` : "Aucune livraison sous 7 jours" },
    { href: "/admin/paiements", label: "À encaisser", value: euro(sum(o.unpaid)), note: late.length ? `${euro(sum(late))} en retard` : "Rien en retard" },
    { href: "/admin/projets", label: "Abonnements", value: euro(monthly.reduce((n, p) => n + p.price, 0)), note: monthly.length ? `Par mois, ${count(monthly.length, "projet")}` : "Aucun projet au mois" },
  ];

  const task = (t: (typeof todo)[number]) => (
    <li key={`${t.kind}${t.id}${t.what}`} className="group relative flex items-center gap-3.5 border-b border-ink/10 py-3 last:border-0">
      <span className={cx("grid size-10 shrink-0 place-items-center rounded-full", t.late ? "bg-ink text-bg" : "bg-ink/10")}>
        <Icon name={t.late ? "alert" : TASK[t.kind].icon} />
      </span>
      <p className="min-w-0 flex-1">
        <Link href={`/admin/${TASK[t.kind].path}/${t.id}`} className="block truncate text-left font-semibold after:absolute after:inset-0" dir="auto">
          {t.who}
        </Link>
        <span className={cx("block text-sm", t.late ? "text-ink" : "text-ink/65")}>{t.what}</span>
      </p>
      <Icon name="next" className="size-4 text-ink/40 transition-colors group-hover:text-lime" />
    </li>
  );

  return (
    <>
      <PageHead title={`Bonjour ${admin.name}`} sub={longDay(o.day)}>
        <NewLead look="btn btn-ghost btn-sm" />
        <NewProject clients={clients} />
      </PageHead>

      <dl className="grid grid-cols-2 overflow-hidden rounded-3xl bg-ink/10 ring-1 ring-ink/10 [gap:1px] xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="relative flex flex-col bg-panel p-4 transition-colors hover:bg-panel2 md:p-6">
            <dt className="text-sm text-ink/75">
              <Link href={s.href} className="after:absolute after:inset-0">
                {s.label}
              </Link>
            </dt>
            <dd className="mt-2 text-[1.6rem] font-bold leading-none tracking-tight tabular-nums md:text-[2rem]">{s.value}</dd>
            <dd className="mt-2 text-sm text-ink/65">{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1fr_1.25fr]">
        <section className={PANEL}>
          <h2 className="flex items-center gap-2.5 font-semibold">
            À traiter {todo.length > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-lime px-2 text-xs font-bold tabular-nums text-bg">{todo.length}</span>}
          </h2>
          {todo.length ? (
            <>
              <ul className="mt-3">{todo.slice(0, TASKS_SHOWN).map(task)}</ul>
              {todo.length > TASKS_SHOWN && (
                <details className="mt-3">
                  <summary className={cx(QUIET, "cursor-pointer list-none")}>Voir la suite ({todo.length - TASKS_SHOWN})</summary>
                  <ul className="mt-1">{todo.slice(TASKS_SHOWN).map(task)}</ul>
                </details>
              )}
            </>
          ) : (
            <p className="mt-4 text-ink/70">Rien ne vous attend. Les nouvelles demandes, les retards et les livraisons proches s'affichent ici.</p>
          )}
        </section>
        <section className={cx(PANEL, "flex flex-col")}>
          <Income months={months} trend={`En ${before.name} : ${before.amount}`} />
        </section>
      </div>

      <section className={cx(PANEL, "mt-4")}>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h2 className="font-semibold">Planning des livraisons</h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink/70">
            {LEGEND.map(([label, look]) => (
              <li key={label} className="flex items-center gap-2">
                <span className={cx("h-3 w-5 rounded-[3px]", look)} /> {label}
              </li>
            ))}
          </ul>
        </div>
        <Planning projects={o.active} day={o.day} />
      </section>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className={PANEL}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-semibold">Dernières demandes</h2>
            <Link href="/admin/demandes" className={QUIET}>
              Tout voir
            </Link>
          </div>
          {o.latest.length ? (
            <ul className="mt-2">
              {o.latest.map((l) => (
                <li key={l.id} className="relative flex items-center justify-between gap-4 border-b border-ink/10 py-3 last:border-0">
                  <p className="min-w-0">
                    <Link href={`/admin/demandes/${l.id}`} className="block truncate text-left font-semibold after:absolute after:inset-0" dir="auto">
                      {l.name || "Sans nom"}
                    </Link>
                    <span className="block truncate text-sm text-ink/65">
                      {offerName(l.service, l.package)} · {ago(l.created_at)}
                    </span>
                  </p>
                  <LeadChip status={l.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-ink/70">Aucune demande pour l'instant. Celles envoyées depuis le formulaire du site arrivent ici toutes seules.</p>
          )}
        </section>
        <section className={PANEL}>
          <h2 className="font-semibold">Ce que les gens demandent</h2>
          <p className="mt-1 text-sm text-ink/65">Demandes reçues sur 90 jours</p>
          {asked ? (
            <ul className="mt-5 flex flex-col gap-4">
              {o.asked.map((a) => (
                <li key={a.service}>
                  <p className="flex justify-between gap-4 text-sm">
                    <span>{SERVICE[a.service]}</span>
                    <span className="tabular-nums text-ink/75">{a.n}</span>
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-ink/10" aria-hidden>
                    <div className="h-full rounded-full bg-ink/70" style={{ width: `${(a.n / o.asked[0].n) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-ink/70">Pas encore de demande sur cette période.</p>
          )}
        </section>
      </div>
    </>
  );
}
