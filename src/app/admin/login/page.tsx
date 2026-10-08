"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { Turnstile, type TurnstileHandle } from "@/components/ui/Turnstile";
import { TURNSTILE_ACTIONS } from "@/config/turnstile";
import { loginAdmin } from "@/lib/admin/api-client";

export default function AdminLoginPage() {
  const router = useRouter();
  const turnstileRef = useRef<TurnstileHandle>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!turnstileToken) {
      setError("Esperá a que termine la verificación de seguridad.");
      return;
    }
    setSubmitting(true);
    try {
      await loginAdmin(email, password, turnstileToken);
      router.replace("/admin/lineas");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "No se pudo iniciar sesión.");
      // El token ya se consumió en el servidor: el próximo intento necesita uno nuevo.
      turnstileRef.current?.reset();
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <section className="w-full max-w-md rounded-xl border border-outline-variant/70 bg-surface-container-lowest p-7 shadow-sm sm:p-10">
        <div className="mb-8">
          <p className="mb-3 font-headline-sm text-2xl font-bold text-ink">
            Cara Sur <span className="text-primary">/</span>
          </p>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-strong">Administración</p>
          <h1 className="mt-2 font-headline-sm text-3xl font-semibold text-ink">Ingresar al panel</h1>
          <p className="mt-2 text-sm text-on-surface-variant">Gestioná el contenido de Cara Sur Modular.</p>
        </div>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <TextField label="Email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
          <TextField label="Contraseña" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required error={error} />
          <Turnstile ref={turnstileRef} action={TURNSTILE_ACTIONS.adminLogin} onTokenChange={setTurnstileToken} />
          <Button type="submit" className="w-full py-3" disabled={submitting}>
            {submitting ? "Ingresando..." : "Ingresar"}
          </Button>
        </form>
      </section>
    </main>
  );
}
