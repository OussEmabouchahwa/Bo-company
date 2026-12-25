import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import Checklist from "@/components/admin/Checklist";
import NoteForm from "@/components/admin/NoteForm";
import WriteTo, { projectMessages } from "@/components/admin/WriteTo";
import { ActionButton, Form, Sheet, Steps } from "@/components/admin/forms";
import { PaymentForm, Payments } from "@/components/admin/payments";
import { Facts, Field, Icon, Money, OfferSelect, PANEL, PageHead, QUIET, Select } from "@/components/admin/ui";
import { addMonth, deleteProject, moveProject, saveProject } from "@/lib/admin/actions";
import { getClients, getProject, getProjectPayments, getSteps } from "@/lib/admin/data";
import { euro, relativeDay, shortDay } from "@/lib/admin/format";
import { PROJECT_STATUS, offerName } from "@/lib/admin/offers";

export const metadata: Metadata = { title: "Projet" };

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const project = await getProject(Number((await params).id) || 0);
  if (!project) notFound();
  const [payments, clients, steps] = await Promise.all([getProjectPayments(project.id), getClients(), getSteps(project.id)]);
  const planned = project.paid + project.owed;
  return (
    <>
      <PageHead title={project.title} back={{ href: "/admin/projets", label: "Projets" }} sub={`${offerName(project.service, project.package)}${project.due_on && project.status !== "done" ? ` · livraison ${relativeDay(project.due_on)}` : ""}`}>
        <Sheet label="Modifier" title="Modifier le projet" look="btn btn-ghost btn-sm">
          <Form key={[project.title, project.client_id, project.service, project.package, project.price, project.monthly, project.start_on, project.due_on].join()} action={saveProject} submit="Enregistrer">
            <input type="hidden" name="id" value={project.id} />
            <Field label="Titre" name="title" required maxLength={120} defaultValue={project.title} autoComplete="off" dir="auto" />
            <Select label="Client" name="client" defaultValue={project.client_id}>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.company && `, ${c.company}`}
                </option>
              ))}
            </Select>
            <OfferSelect defaultValue={`${project.service}:${project.package}`} />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Début" name="start_on" type="date" required defaultValue={project.start_on} />
              <Field label="Livraison" name="due_on" type="date" defaultValue={project.due_on ?? ""} />
            </div>
            <p className="-mt-2 text-sm text-ink/60">Changer la livraison déplace aussi le paiement prévu ce jour-là.</p>
            <Money label="Prix en euros" name="price" required defaultValue={project.price / 100} />
            <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
              <input type="checkbox" name="monthly" defaultChecked={!!project.monthly} className="size-5 accent-[#C5FF3D]" /> Payé tous les mois
            </label>
          </Form>
        </Sheet>
        <WriteTo phone={project.phone} email={project.email} messages={projectMessages(project, payments.find((p) => p.late))} />
      </PageHead>

      <Steps action={moveProject} id={project.id} steps={PROJECT_STATUS} current={project.status} label="Étape du projet" />

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_1fr] xl:items-start">
        <div className="flex flex-col gap-4">
          <ViewTransition name={`projet-${project.id}`} share="morph" default="none">
            <section className={PANEL}>
              <Checklist project={project.id} steps={steps} />
            </section>
          </ViewTransition>
          <section className={PANEL}>
            <h2 className="text-sm text-ink/75">Payé</h2>
            <p className="mt-2 text-[2.2rem] font-bold leading-none tracking-tight tabular-nums">
              {euro(project.paid)} <span className="text-lg font-semibold tracking-normal text-ink/60">sur {euro(planned)}</span>
            </p>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-ink/10" aria-hidden>
              <div className="h-full rounded-full bg-lime" style={{ width: `${planned ? (project.paid / planned) * 100 : 0}%` }} />
            </div>
            {!project.monthly && planned !== project.price && (
              <p className="mt-4 flex items-start gap-2 text-sm">
                <Icon name="alert" className="mt-0.5 size-4" /> Les paiements font {euro(planned)}, le prix est de {euro(project.price)}.
              </p>
            )}
          </section>
          <section className={PANEL}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">Paiements</h2>
              <div className="flex flex-wrap gap-2">
                {!!project.monthly && (
                  <ActionButton action={addMonth} values={{ id: project.id }} look={QUIET}>
                    Ajouter le mois suivant
                  </ActionButton>
                )}
                <Sheet label="Ajouter" title="Nouveau paiement" icon="plus" look={QUIET}>
                  <PaymentForm project={project.id} />
                </Sheet>
              </div>
            </div>
            {payments.length ? <Payments list={payments} project={false} /> : <p className="mt-4 text-ink/70">Aucun paiement prévu.</p>}
          </section>
        </div>

        <div className="flex flex-col gap-4">
          <section className={PANEL}>
            <h2 className="mb-4 font-semibold">Détails</h2>
            <Facts
              items={[
                [
                  "Client",
                  <Link key="client" href={`/admin/clients/${project.client_id}`} className="-my-2.5 inline-block py-2.5 font-semibold underline underline-offset-4 hover:text-lime">
                    <bdi>{project.client}</bdi>
                  </Link>,
                ],
                ["Prix", `${euro(project.price)}${project.monthly ? " par mois" : ""}`],
                ["Début", shortDay(project.start_on)],
                ["Livraison", project.due_on ? shortDay(project.due_on) : "Pas de date"],
              ]}
            />
          </section>
          <NoteForm on="projects" id={project.id} note={project.note} />
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <ActionButton action={deleteProject} values={{ id: project.id }} confirm={payments.length ? "Supprimer avec ses paiements ?" : "Supprimer pour toujours ?"} look={QUIET}>
          Supprimer le projet
        </ActionButton>
      </div>
    </>
  );
}
