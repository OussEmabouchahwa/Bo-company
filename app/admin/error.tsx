"use client";

/** A query failed, most often because the database did not answer. Placed here to also cover the login and the menu. */
export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-xl px-5 py-24">
      <h1 className="display text-[clamp(1.45rem,1rem+1.9vw,2.4rem)] !leading-[1.08]">Page non chargée</h1>
      <p className="mb-6 mt-4 text-ink/75">La base de données n'a pas répondu. Vérifiez votre connexion, puis réessayez.</p>
      <button type="button" onClick={reset} className="btn btn-lime btn-sm">
        Réessayer
      </button>
    </main>
  );
}
