import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Form } from "@/components/admin/forms";
import { Brand, Field, Icon } from "@/components/admin/ui";
import { login } from "@/lib/admin/actions";
import { dbReady, isDemo, one } from "@/lib/admin/db";
import { getAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Connexion" };

/** Clips of the picture: start and length in percent, one list per track. */
const TRACKS = [
  [[0, 22], [24, 30], [56, 14], [72, 28]],
  [[8, 40], [50, 20], [74, 18]],
  [[0, 12], [16, 26], [44, 48]],
];

export default async function LoginPage() {
  if (dbReady && (await getAdmin())) redirect("/admin");
  const problem = !dbReady ? "La base de données n'est pas branchée. Ajoutez TURSO_DATABASE_URL et TURSO_AUTH_TOKEN, puis redéployez." : !(await one("SELECT 1 FROM admins")) ? "Aucun compte pour l'instant. Lancez « npm run admin:create » dans le dossier du site." : null;

  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-[1.15fr_1fr] lg:grid-rows-1">
      <section className="flex flex-col justify-between gap-8 overflow-hidden bg-lime px-5 pb-6 pt-4 text-bg lg:p-11">
        <Brand href="/fr" dark />
        <div>
          <h1 className="display text-[clamp(3.2rem,11.5vw,9.5rem)] !leading-[1.06]">
            La
            <br />
            régie
          </h1>
          <p className="mt-4 max-w-sm text-[1.05rem] font-medium lg:mt-7 lg:text-[1.15rem]">Demandes, projets, clients et paiements de BO Studio, au même endroit.</p>
        </div>
        <div className="relative flex flex-col gap-1.5 pt-5 max-lg:hidden" aria-hidden>
          {TRACKS.map((clips, i) => (
            <div key={i} className="relative h-8">
              {clips.map(([start, width]) => (
                <span key={start} className="absolute inset-y-0 rounded-md bg-bg" style={{ left: `${start}%`, width: `${width}%` }} />
              ))}
            </div>
          ))}
          <span className="playhead playing absolute inset-y-0 left-0 w-[3px] bg-lime mix-blend-difference" />
        </div>
      </section>

      <section className="relative isolate flex items-start overflow-hidden px-3 py-6 lg:items-center lg:justify-center lg:p-11">
        <div className="spot absolute!" data-scene="login" aria-hidden />
        <div className="glass mx-auto w-full max-w-[460px] p-6 md:p-10">
          <h2 className="text-2xl font-bold lg:text-[1.75rem]">Connexion</h2>
          <p className="mb-8 mt-2 text-ink/70">Espace réservé à BO Studio.</p>
          {problem ? (
            <p className="flex gap-3 rounded-2xl p-4 ring-1 ring-ink/25">
              <Icon name="alert" className="mt-0.5 size-5" /> {problem}
            </p>
          ) : (
            <Form action={login} submit="Se connecter" look="btn-lime w-full justify-center">
              <Field label="E-mail" name="email" type="email" autoComplete="username" required defaultValue={isDemo ? process.env.DEMO_EMAIL : undefined} />
              <Field label="Mot de passe" name="password" type="password" autoComplete="current-password" required defaultValue={isDemo ? process.env.DEMO_PASSWORD : undefined} />
            </Form>
          )}
          {isDemo && <p className="mt-6 text-sm text-ink/65">Démo avec des données d'exemple : le compte est déjà rempli, appuyez sur « Se connecter ».</p>}
        </div>
      </section>
    </main>
  );
}
