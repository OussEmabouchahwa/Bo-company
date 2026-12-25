import type { Metadata } from "next";
import Board from "@/components/admin/Board";
import { OpenSheet } from "@/components/admin/forms";
import { Empty, Filters, PageHead } from "@/components/admin/ui";
import { count } from "@/lib/admin/agenda";
import { getProjects } from "@/lib/admin/data";
import { daysBetween, euro, shortDay, today } from "@/lib/admin/format";
import { PROJECT_STATUS, SERVICE, SERVICES } from "@/lib/admin/offers";

export const metadata: Metadata = { title: "Projets" };

const COLUMNS = [
  { status: "todo", name: PROJECT_STATUS.todo, next: "Démarrer", empty: "Aucun projet en attente." },
  { status: "doing", name: PROJECT_STATUS.doing, next: "Envoyer en validation", empty: "Aucun projet en cours." },
  { status: "review", name: PROJECT_STATUS.review, next: "Marquer livré", empty: "Aucun client ne doit valider." },
  { status: "done", name: PROJECT_STATUS.done, empty: "Les projets livrés restent ici." },
];

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const wanted = (await searchParams).service;
  const service = SERVICES.find((s) => s === wanted) ?? null;
  const projects = await getProjects(service);
  const day = today();
  const cards = projects.map((p) => {
    const late = p.status !== "done" && !!p.due_on && p.due_on < day;
    return {
      id: p.id,
      status: p.status,
      title: p.title,
      client: p.client,
      service: SERVICE[p.service],
      price: `${euro(p.price)}${p.monthly ? " / mois" : ""}`,
      due: p.due_on ? { late, text: late ? `Retard de ${count(daysBetween(p.due_on, day), "jour")}` : shortDay(p.due_on) } : null,
      paid: p.paid + p.owed ? Math.round((p.paid / (p.paid + p.owed)) * 100) : null,
      work: p.steps ? { done: p.steps_done, all: p.steps } : null,
    };
  });
  // the most recent deliveries first
  const done = cards.filter((c) => c.status === "done").reverse();
  return (
    <>
      <PageHead title="Projets" sub="Le trait montre l'avancement du travail. Glissez une carte ou appuyez sur son bouton pour changer d'étape.">
        <OpenSheet sheet="new-project">Nouveau projet</OpenSheet>
      </PageHead>
      <div className="mb-5">
        <Filters label="Filtrer par service" items={[{ href: "/admin/projets", label: "Tous", active: !service }, ...SERVICES.map((s) => ({ href: `/admin/projets?service=${s}`, label: SERVICE[s], active: s === service }))]} />
      </div>
      {projects.length || service ? <Board columns={COLUMNS} cards={[...cards.filter((c) => c.status !== "done"), ...done]} /> : <Empty title="Aucun projet pour l'instant.">Créez-en un ici, ou ouvrez une demande et appuyez sur « Créer le projet » : tout est déjà rempli.</Empty>}
    </>
  );
}
