"use client";

import { Alert, Button, FormField, Input, PasswordInput } from "@/components/ui/Form";
import { useAuth } from "@/context/AuthContext";
import { useFormDraft } from "@/hooks/useFormDraft";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { isPublicMarketingPath, safeRedirect } from "@/lib/navigation";

function ConnexionForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get("redirect"));
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [emailLocked, setEmailLocked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm, clearDraft] = useFormDraft(
    "aksantiship_draft_connexion",
    { email: "", password: "" },
    ["password"],
  );

  // searchParams / reset : après mount pour éviter le mismatch d'hydratation
  useEffect(() => {
    const emailFromQuery = (searchParams.get("email") ?? "").trim();
    const justReset = searchParams.get("reset") === "1";
    if (emailFromQuery) {
      setForm((prev) =>
        prev.email === emailFromQuery ? prev : { ...prev, email: emailFromQuery },
      );
      if (justReset) setEmailLocked(true);
    }
    if (justReset) {
      setInfo("Mot de passe mis à jour. Connectez-vous avec votre nouveau mot de passe.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setIsSubmitting(true);

    const err = await login(form.email, form.password);
    if (err) {
      setError(err);
      setIsSubmitting(false);
      return;
    }
    clearDraft();
    // Connecté → application (pas le site vitrine)
    const destination =
      !redirectTo || isPublicMarketingPath(redirectTo) ? "/tableau-de-bord" : redirectTo;
    router.push(destination);
  };

  const forgotHref = form.email.trim()
    ? `/auth/mot-de-passe-oublie?email=${encodeURIComponent(form.email.trim())}`
    : "/auth/mot-de-passe-oublie";

  return (
    <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-extrabold text-foreground">Se connecter</h1>
      {redirectTo !== "/" && (
        <p className="mt-2 text-sm text-muted">
          Connectez-vous pour accéder à la page demandée.
        </p>
      )}

      {info && (
        <div className="mt-4">
          <Alert type="success">{info}</Alert>
        </div>
      )}

      {error && (
        <div className="mt-4 space-y-2">
          <Alert type="error">{error}</Alert>
          {error.toLowerCase().includes("confirmer votre adresse email") && (
            <p className="text-center text-sm">
              <Link href="/auth/verifier-email" className="font-semibold text-aksanti-red hover:underline">
                Renvoyer l&apos;e-mail de confirmation
              </Link>
            </p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <FormField label="Adresse mail" required>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            autoComplete="email"
            readOnly={emailLocked}
          />
        </FormField>
        <FormField label="Mot de passe" required>
          <PasswordInput
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            autoComplete="current-password"
          />
        </FormField>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Connexion en cours…" : "Se connecter"}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm">
        <Link href={forgotHref} className="text-aksanti-red hover:underline">
          Mot de passe oublié ?
        </Link>
      </p>

      <p className="mt-6 text-center text-sm text-muted">
        Pas encore de compte ?{" "}
        <Link
          href={redirectTo !== "/" ? `/auth/inscription?redirect=${encodeURIComponent(redirectTo)}` : "/auth/inscription"}
          className="font-semibold text-aksanti-red hover:underline"
        >
          Créer un compte
        </Link>
      </p>
    </div>
  );
}

export default function ConnexionPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
          <p className="text-sm text-muted">Chargement...</p>
        </div>
      }
    >
      <ConnexionForm />
    </Suspense>
  );
}
