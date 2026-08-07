"use client";

import { Alert, Button, FormField, Input } from "@/components/ui/Form";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function MotDePasseOublieForm() {
  const { resetPasswordRequest } = useAuth();
  const searchParams = useSearchParams();
  const callbackError = searchParams.get("error");

  // searchParams n'est fiable qu'après mount → évite le mismatch SSR/client
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [hasPrefill, setHasPrefill] = useState(false);
  const [changeEmail, setChangeEmail] = useState(true);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fromQuery = (searchParams.get("email") ?? "").trim();
    if (fromQuery) {
      setEmail(fromQuery);
      setHasPrefill(true);
      setChangeEmail(false);
    }
    if (callbackError) {
      const messages: Record<string, string> = {
        auth_callback_missing_code:
          "Lien de réinitialisation incomplet. Rouvrez le lien depuis votre e-mail, ou demandez-en un nouveau.",
        auth_callback_exchange_failed:
          "Impossible d'utiliser ce lien (expiré, déjà utilisé, ou ouvert dans un autre navigateur). Demandez un nouveau lien et ouvrez-le directement — certains webmails prévisualisent le lien et l'invalident.",
      };
      setError(
        messages[callbackError] ??
          "Le lien de réinitialisation est invalide ou a expiré. Demandez-en un nouveau.",
      );
    }
    setReady(true);
  }, [searchParams, callbackError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const target = email.trim();
    if (!target) {
      setError("Indiquez l'adresse e-mail du compte.");
      return;
    }

    setIsSubmitting(true);
    const err = await resetPasswordRequest(target);
    if (err) {
      setError(err);
      setIsSubmitting(false);
      return;
    }

    setSent(true);
    setIsSubmitting(false);
  };

  if (!ready) {
    return (
      <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-foreground">
          Réinitialiser le mot de passe
        </h1>
        <p className="mt-2 text-sm text-muted">Chargement…</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-extrabold text-foreground">Réinitialiser le mot de passe</h1>

      {sent ? (
        <div className="mt-6">
          <Alert type="success">
            Un email de réinitialisation a été envoyé à <strong>{email}</strong>.
            Vérifiez votre boîte (et les spams). Cliquez sur le lien, ou utilisez le{" "}
            <strong>code numérique</strong> de l&apos;e-mail sur la page de
            réinitialisation si le lien échoue.
          </Alert>
          <Link
            href={`/auth/connexion?email=${encodeURIComponent(email.trim())}`}
            className="mt-4 inline-block text-sm font-semibold text-aksanti-red hover:underline"
          >
            Retour à la connexion
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && <Alert type="error">{error}</Alert>}

          {hasPrefill && !changeEmail ? (
            <>
              <p className="text-sm text-muted">
                Nous allons envoyer un lien de réinitialisation à :
              </p>
              <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-foreground">
                {email}
              </p>
              <button
                type="button"
                onClick={() => setChangeEmail(true)}
                className="text-sm font-semibold text-aksanti-red hover:underline"
              >
                Utiliser une autre adresse
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-muted">
                Confirmez l&apos;adresse e-mail qui recevra le lien de réinitialisation.
              </p>
              <FormField label="Adresse mail" required>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </FormField>
            </>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting || !email.trim()}>
            {isSubmitting ? "Envoi en cours…" : "Confirmer l'envoi du lien"}
          </Button>

          <p className="text-center text-sm text-muted">
            <Link href="/auth/connexion" className="font-semibold text-aksanti-red hover:underline">
              Retour à la connexion
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}

export default function MotDePasseOubliePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-extrabold text-foreground">
            Réinitialiser le mot de passe
          </h1>
          <p className="mt-2 text-sm text-muted">Chargement…</p>
        </div>
      }
    >
      <MotDePasseOublieForm />
    </Suspense>
  );
}
