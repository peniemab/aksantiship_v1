import Link from "next/link";

export default function OpportuniteNotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-surface px-4 text-center">
      <h1 className="text-2xl font-extrabold text-foreground">Bourse introuvable</h1>
      <p className="max-w-md text-sm text-muted">
        Cette opportunité n&apos;existe pas ou n&apos;est plus dans le catalogue.
      </p>
      <Link
        href="/opportunites"
        className="rounded-full bg-aksanti-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-aksanti-red-dark"
      >
        Retour aux opportunités
      </Link>
    </main>
  );
}
