"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { authenticateAdmin, MOCK_ADMIN_CREDENTIALS } from "@/lib/admin/services";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!authenticateAdmin(email, password)) {
      setError("El email o la contraseña no son correctos.");
      return;
    }
    router.replace("/admin/lineas");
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
          <Button type="submit" className="w-full py-3">Ingresar</Button>
        </form>
        <p className="mt-6 border-t border-outline-variant/60 pt-5 text-xs text-outline">
          Acceso de prueba: {MOCK_ADMIN_CREDENTIALS.email} / {MOCK_ADMIN_CREDENTIALS.password}
        </p>
      </section>
    </main>
  );
}
