"use client";

import { useEffect } from "react";

import { Button, ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/**
 * Error inesperado en cualquier página. Es autocontenido (sin header ni footer): si el fallo vino
 * de ahí, reintentar con esos componentes volvería a fallar.
 */
export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-margin-mobile py-20 md:px-margin-desktop">
      <div className="max-w-lg space-y-5 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-primary-strong">
          <Icon name="error" className="text-3xl" />
        </div>
        <h1 className="font-headline-md text-3xl font-bold text-ink">Algo salió mal</h1>
        <p className="text-sm text-on-surface-variant">
          Tuvimos un problema al cargar esta página. Probá de nuevo; si sigue pasando, volvé al inicio.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button icon="refresh" onClick={() => retry()} className="px-7 py-3.5">
            Reintentar
          </Button>
          <ButtonLink href="/" variant="outline" className="px-7 py-3.5">
            Ir al inicio
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
