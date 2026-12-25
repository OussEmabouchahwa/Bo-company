import Link from "next/link";
import { deletePayment, markPaid, markUnpaid, savePayment } from "@/lib/admin/actions";
import { count } from "@/lib/admin/agenda";
import type { Payment } from "@/lib/admin/data";
import { daysBetween, euro, shortDay, today, whatsapp } from "@/lib/admin/format";
import { message } from "@/lib/admin/messages";
import { cx } from "@/lib/utils";
import { ActionButton, Form, Sheet } from "./forms";
import { Chip, Field, Money, QUIET } from "./ui";

export function PaymentForm({ payment, project }: { payment?: Payment; project: number }) {
  return (
    <Form action={savePayment} submit={payment ? "Enregistrer" : "Ajouter le paiement"}>
      <input type="hidden" name={payment ? "id" : "project"} value={payment?.id ?? project} />
      <Field label="Nom" name="label" required maxLength={80} defaultValue={payment?.label} placeholder="Acompte" autoComplete="off" />
      <Money label="Montant en euros" name="amount" required defaultValue={payment ? payment.amount / 100 : ""} />
      <Field label="Prévu le" name="due_on" type="date" required defaultValue={payment?.due_on ?? today()} />
      <Field label="Payé le" name="paid_on" type="date" defaultValue={payment?.paid_on ?? ""} hint="Vide : pas encore payé" />
    </Form>
  );
}

/** Payments as rows. `project` is false on a project page, where its name would repeat on each line. */
export function Payments({ list, project = true }: { list: Payment[]; project?: boolean }) {
  const day = today();
  return (
    <div className="@container">
      <ul className="@2xl:grid @2xl:grid-cols-[1fr_auto_auto_auto] @2xl:gap-x-6">
        {list.map((p) => {
          const remind = p.late && whatsapp(p.phone, message("reminder", p.locale, { name: p.client, title: p.title, amount: p.amount, day: p.due_on }));
          return (
            <li key={p.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 border-b border-ink/10 py-4 last:border-0 @2xl:col-span-4 @2xl:grid-cols-subgrid @2xl:gap-x-6">
              {project ? (
                <Link href={`/admin/projets/${p.project_id}`} className="group block min-w-0 py-0.5">
                  <span className="block truncate font-semibold">{p.label}</span>
                  <span className="block truncate text-sm text-ink/65 underline decoration-ink/25 underline-offset-4 group-hover:text-ink group-hover:decoration-ink">
                    {p.title} · <bdi>{p.client}</bdi>
                  </span>
                </Link>
              ) : (
                <p className="truncate font-semibold">{p.label}</p>
              )}
              <p className="text-end text-[1.05rem] font-bold tabular-nums">{euro(p.amount)}</p>
              <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 @2xl:contents">
                {p.paid_on ? <Chip icon="check">Payé le {shortDay(p.paid_on)}</Chip> : p.late ? <Chip tone="alert">Retard de {count(daysBetween(p.due_on, day), "jour")}</Chip> : p.due_on < day ? <Chip>À la livraison</Chip> : <Chip>Prévu le {shortDay(p.due_on)}</Chip>}
                <div className="flex flex-wrap gap-2 @2xl:justify-end">
                  {remind && (
                    <a href={remind} target="_blank" rel="noopener noreferrer" className={QUIET}>
                      Relancer
                    </a>
                  )}
                  {!p.paid_on && (
                    <ActionButton action={markPaid} values={{ id: p.id }} undo={{ action: markUnpaid, values: { id: p.id } }} icon="check" look={cx(QUIET, "hover:!border-lime")}>
                      Payé
                    </ActionButton>
                  )}
                  <Sheet label="Modifier" title="Modifier le paiement" look={QUIET}>
                    <PaymentForm key={[p.label, p.amount, p.due_on, p.paid_on].join()} payment={p} project={p.project_id} />
                    <div className="mt-8 border-t border-ink/10 pt-5">
                      <ActionButton action={deletePayment} values={{ id: p.id }} confirm="Supprimer pour toujours ?" look={QUIET}>
                        Supprimer ce paiement
                      </ActionButton>
                    </div>
                  </Sheet>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
