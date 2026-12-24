import Link from "next/link";
import Nav from "@/components/admin/Nav";
import { Brand, Icon } from "@/components/admin/ui";
import { logout } from "@/lib/admin/actions";
import { countNewLeads } from "@/lib/admin/data";
import { isDemo } from "@/lib/admin/db";
import { requireAdmin } from "@/lib/admin/session";

const ROUND = "grid size-11 place-items-center rounded-full text-ink/70 transition-colors hover:bg-ink/10 hover:text-ink";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const waiting = await countNewLeads();
  const signOut = (
    <form action={logout}>
      <button className={ROUND} aria-label="Se déconnecter" title="Se déconnecter">
        <Icon name="out" />
      </button>
    </form>
  );
  return (
    <div className="lg:grid lg:grid-cols-[236px_1fr]">
      <a href="#main" className="skip">
        Aller au contenu
      </a>
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-e border-ink/10 px-4 pb-5 pt-7 lg:flex">
        <div className="mb-8 px-3">
          <Brand href="/admin" />
        </div>
        <Nav waiting={waiting} />
        <div className="mt-auto pt-8">
          <a href="/fr" target="_blank" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-semibold text-ink/65 hover:text-ink">
            Voir le site <span className="arrow">↗</span>
          </a>
          <div className="mt-2 flex items-center justify-between gap-2 border-t border-ink/10 pt-4 ps-3">
            <p className="min-w-0 text-sm">
              <span className="block truncate font-semibold">{admin.name}</span>
              <span className="block truncate text-ink/60">{admin.email}</span>
            </p>
            {signOut}
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="flex items-center justify-between border-b border-ink/10 px-4 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] lg:hidden">
          <Brand href="/admin" />
          <div className="flex">
            <Link href="/admin/reglages" className={ROUND} aria-label="Réglages">
              <Icon name="gear" />
            </Link>
            {signOut}
          </div>
        </header>
        {isDemo && <p className="border-b border-ink/10 bg-panel2 px-4 py-2.5 text-center text-sm text-ink/80">Démo : données d'exemple, effacées à chaque lancement. N'y mettez rien d'important.</p>}
        <main id="main" className="mx-auto max-w-[1360px] px-4 pb-32 pt-7 lg:px-10 lg:pb-16 lg:pt-10">
          {children}
        </main>
      </div>
      <Nav waiting={waiting} bar />
    </div>
  );
}
