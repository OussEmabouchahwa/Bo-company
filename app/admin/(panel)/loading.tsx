/** Shown while a page reads the database, only when that takes long enough to be noticed. */
export default function Loading() {
  return (
    <div role="status" aria-label="Chargement" className="late">
      <div className="animate-pulse motion-reduce:animate-none">
        <div className="mb-8 h-9 w-56 rounded-xl bg-ink/10" />
        <div className="h-32 rounded-3xl bg-panel" />
        <div className="mt-4 h-80 rounded-3xl bg-panel" />
      </div>
    </div>
  );
}
