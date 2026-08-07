"use client";

import { Alert, Button, FormField, Input, PasswordInput } from "@/components/ui/Form";
import { useAuth } from "@/context/AuthContext";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * Session recovery déjà établie via /auth/confirm (token_hash) ou /auth/callback (PKCE).
 * Fallback : code OTP reçu dans l'e-mail (sans PKCE).
 */
export default function ReinitialiserMotDePassePage() {
  const { user, isLoading, updatePassword } = useAuth();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ready, setReady] = useState(false);
  const [otpEmail, setOtpEmail] = useState("");
  const [otpToken, setOtpToken] = useState("");
  const [otpSubmitting, setOtpSubmitting] = useState(false);
  const [otpError, setOtpError] = useState("");

  useEffect(() => {
    // Si un ?code= arrive encore ici, le renvoyer au callback serveur (cookies PKCE).
    const url = new URL(window.location.href);
    const code = url.searchParams.get("code");
    if (code) {
      const params = new URLSearchParams({
        code,
        flow: "recovery",
        next: "/auth/reinitialiser-mot-de-passe",
      });
      window.location.replace(`/auth/callback?${params.toString()}`);
      return;
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || isLoading || user) return;
    // Laisse le temps à AuthContext de sync après redirect cookie
    const t = window.setTimeout(() => {
      /* noop — l'UI gère !user */
    }, 400);
    return () => window.clearTimeout(t);
  }, [ready, isLoading, user]);

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");
    if (!isSupabaseConfigured()) {
      setOtpError("Configuration Supabase manquante.");
      return;
    }
    const email = otpEmail.trim();
    const token = otpToken.trim();
    if (!email || !token) {
      setOtpError("Indiquez l'e-mail et le code reçu.");
      return;
    }

    setOtpSubmitting(true);
    const supabase = createClient();
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "recovery",
    });
    setOtpSubmitting(false);

    if (verifyError) {
      console.error("[auth/recovery] verifyOtp:", verifyError.message);
      setOtpError(
        "Code invalide ou expiré. Vérifiez le code de l'e-mail, ou demandez un nouveau lien.",
      );
      return;
    }

    // Session recovery active → AuthContext sync → formulaire MDP
    window.location.replace("/auth/reinitialiser-mot-de-passe");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setIsSubmitting(true);
    const { error: err, email } = await updatePassword(password);
    if (err) {
      setError(err);
      setIsSubmitting(false);
      return;
    }

    const params = new URLSearchParams({ reset: "1" });
    if (email) params.set("email", email);
    router.replace(`/auth/connexion?${params.toString()}`);
  };

  if (!ready || isLoading) {
    return (
      <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-foreground">Nouveau mot de passe</h1>
        <p className="mt-2 text-sm text-muted">Validation du lien sécurisé…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-foreground">Ouvrir la réinitialisation</h1>
        <p className="mt-2 text-sm text-muted">
          Le lien automatique n&apos;a pas pu ouvrir la session.
        </p>

        <form onSubmit={handleOtpVerify} className="mt-6 space-y-4">
          {otpError && <Alert type="error">{otpError}</Alert>}
          <FormField label="Adresse e-mail" required>
            <Input
              type="email"
              value={otpEmail}
              onChange={(e) => setOtpEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </FormField>
          <FormField label="Code de l'e-mail" required>
            <Input
              type="text"
              inputMode="numeric"
              value={otpToken}
              onChange={(e) => setOtpToken(e.target.value)}
              required
              autoComplete="one-time-code"
              placeholder="123456"
            />
          </FormField>
          <Button type="submit" className="w-full" disabled={otpSubmitting}>
            {otpSubmitting ? "Vérification…" : "Continuer"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted">
          <Link
            href="/auth/mot-de-passe-oublie"
            className="font-semibold text-aksanti-red hover:underline"
          >
            Renvoyer un e-mail
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-extrabold text-foreground">Nouveau mot de passe</h1>
      <p className="mt-2 text-sm text-muted">
        Choisissez un nouveau mot de passe pour <strong>{user.email}</strong>.
        Il doit être différent de l&apos;ancien.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {error && <Alert type="error">{error}</Alert>}
        <FormField label="Nouveau mot de passe" required>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            minLength={6}
            autoFocus
          />
        </FormField>
        <FormField label="Confirmer le mot de passe" required>
          <PasswordInput
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            minLength={6}
          />
        </FormField>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Enregistrement…" : "Enregistrer le mot de passe"}
        </Button>
      </form>
    </div>
  );
}
