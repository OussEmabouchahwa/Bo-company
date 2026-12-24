import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl py-10">
      <h1 className="display text-[clamp(1.45rem,1rem+1.9vw,2.4rem)] !leading-[1.08]">Introuvable</h1>
      <p className="mb-6 mt-4 text-ink/75">Cette fiche a été supprimée ou l'adresse est incomplète.</p>
      <Link href="/admin" className="btn btn-lime btn-sm">
        Retour à l'accueil
      </Link>
    </div>
  );
}
