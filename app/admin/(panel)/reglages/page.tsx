import type { Metadata } from "next";
import { ActionButton, Form } from "@/components/admin/forms";
import { Chip, Field, Money, PANEL, PageHead, QUIET } from "@/components/admin/ui";
import { changePassword, closeOtherSessions, saveAccount, saveGoal } from "@/lib/admin/actions";
import { getDevices, getSetting } from "@/lib/admin/data";
import { ago } from "@/lib/admin/format";
import { MIN_PASSWORD } from "@/lib/admin/password";
import { requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Réglages" };

const FILES = [
  ["demandes", "Demandes"],
  ["clients", "Clients"],
  ["paiements", "Paiements"],
];

export default async function SettingsPage() {
  const [admin, devices, goal] = await Promise.all([requireAdmin(), getDevices(), getSetting("goal")]);
  return (
    <>
      <PageHead title="Réglages" />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 xl:items-start">
        <section className={PANEL}>
          <h2 className="mb-5 font-semibold">Votre compte</h2>
          <Form action={saveAccount} submit="Enregistrer" empty>
            <Field label="Prénom" name="name" required maxLength={80} autoComplete="given-name" defaultValue={admin.name} />
            <Field label="E-mail de connexion" name="email" type="email" required maxLength={200} autoComplete="username" defaultValue={admin.email} />
            <Field label="Mot de passe actuel" name="current" type="password" required autoComplete="current-password" />
          </Form>
        </section>
        <section className={PANEL}>
          <h2 className="mb-5 font-semibold">Changer le mot de passe</h2>
          <Form action={changePassword} submit="Changer le mot de passe" empty>
            <Field label="Mot de passe actuel" name="current" type="password" required autoComplete="current-password" />
            <Field label="Nouveau mot de passe" name="next" type="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="new-password" hint={`${MIN_PASSWORD} caractères au minimum. Une phrase courte est facile à retenir.`} />
            <Field label="Nouveau mot de passe, encore une fois" name="again" type="password" required minLength={MIN_PASSWORD} maxLength={200} autoComplete="new-password" />
          </Form>
        </section>
        <section className={PANEL}>
          <h2 className="font-semibold">Objectif du mois</h2>
          <p className="mb-5 mt-2 text-ink/70">Ce que vous voulez encaisser chaque mois. Le menu montre où vous en êtes. Vide ou 0 : pas d'objectif.</p>
          <Form action={saveGoal} submit="Enregistrer l'objectif">
            <Money label="Montant en euros" name="goal" placeholder="500" defaultValue={goal ? goal / 100 : ""} />
          </Form>
        </section>
        <section className={PANEL}>
          <h2 className="font-semibold">Appareils connectés</h2>
          <ul className="mb-5 mt-2">
            {devices.map((d, i) => (
              <li key={i} className="flex min-h-14 items-center justify-between gap-4 border-b border-ink/10 py-2.5 last:border-0">
                <p>
                  <span className="block font-semibold">{d.device}</span>
                  <span className="block text-sm text-ink/65">Connecté {ago(d.created_at)}</span>
                </p>
                {d.current && <Chip>Cet appareil</Chip>}
              </li>
            ))}
          </ul>
          {devices.length > 1 ? (
            <ActionButton action={closeOtherSessions} look={QUIET}>
              Déconnecter les autres appareils
            </ActionButton>
          ) : (
            <p className="text-sm text-ink/65">Vous êtes connecté sur cet appareil seulement.</p>
          )}
        </section>
        <section className={PANEL}>
          <h2 className="font-semibold">Télécharger vos données</h2>
          <p className="mb-5 mt-2 text-ink/70">Un fichier par liste, à ouvrir avec Excel ou Google Sheets. Il contient des noms et des numéros : gardez-le pour vous.</p>
          <div className="flex flex-wrap gap-2">
            {FILES.map(([table, label]) => (
              <a key={table} href={`/admin/export/${table}`} className={QUIET}>
                {label}
              </a>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
