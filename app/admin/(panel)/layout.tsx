import { cookies } from "next/headers";
import ClientForm from "@/components/admin/ClientForm";
import Dock from "@/components/admin/Dock";
import { ProjectForm } from "@/components/admin/NewProject";
import Sidebar, { type Counts } from "@/components/admin/Sidebar";
import { Spotlight } from "@/components/admin/Spotlight";
import Toasts from "@/components/admin/Toasts";
import Topbar from "@/components/admin/Topbar";
import { Sheet } from "@/components/admin/forms";
import { LeadForm } from "@/components/admin/leads";
import { QuoteForm } from "@/components/admin/quotes";
import { Icon } from "@/components/admin/ui";
import { logout } from "@/lib/admin/actions";
import { getAgenda, getClients, getReceived, getSetting } from "@/lib/admin/data";
import { isDemo } from "@/lib/admin/db";
import { euro, monthName } from "@/lib/admin/format";
import { requireAdmin } from "@/lib/admin/session";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [agenda, clients, received, aim, jar] = await Promise.all([getAgenda(), getClients(), getReceived(), getSetting("goal"), cookies()]);
  const late = agenda.unpaid.filter((p) => p.late).length;
  const counts: Counts = {
    "/admin/demandes": { n: agenda.fresh.length, lime: true, says: "nouvelles" },
    "/admin/devis": { n: agenda.accepted.length, lime: true, says: "acceptés" },
    "/admin/paiements": { n: late, says: "en retard" },
  };
  return (
    <>
      <Spotlight />
      <a href="#main" className="skip">
        Aller au contenu
      </a>
      <div className="lg:flex">
        <Sidebar counts={counts} folded={jar.get("regie_menu")?.value === "small"} goal={aim ? { share: received.month / aim, got: euro(received.month), aim: euro(aim), month: monthName(agenda.day.slice(0, 7)) } : null} />
        <div className="min-w-0 flex-1 pt-3 lg:px-3.5 lg:pt-3.5">
          <Topbar
            name={admin.name}
            email={admin.email}
            notices={agenda.notices}
            signOut={
              <form action={logout}>
                <button className="flex min-h-12 w-full items-center gap-3.5 rounded-2xl px-3 font-semibold hover:bg-ink/[0.08]">
                  <Icon name="out" className="text-ink/70" /> Se déconnecter
                </button>
              </form>
            }
          />
          <main id="main" className="mx-auto max-w-[1400px] px-4 pb-36 pt-7 lg:px-3 lg:pb-10 lg:pt-9">
            {isDemo && <p className="mb-6 w-fit rounded-full px-4 py-2 text-sm text-ink/80 ring-1 ring-inset ring-ink/20">Démo : données d'exemple, effacées à chaque lancement.</p>}
            {children}
          </main>
        </div>
      </div>
      <Dock counts={counts} />
      <Toasts />

      {/* opened from the search window, the top bar and the pages */}
      <Sheet id="new-lead" title="Nouvelle demande">
        <LeadForm />
      </Sheet>
      <Sheet id="new-quote" title="Nouveau devis">
        <QuoteForm />
      </Sheet>
      <Sheet id="new-project" title="Nouveau projet">
        <ProjectForm clients={clients} />
      </Sheet>
      <Sheet id="new-client" title="Nouveau client">
        <ClientForm />
      </Sheet>
    </>
  );
}
