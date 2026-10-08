import type { Metadata } from "next";

import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { COTIZADOR_PATH } from "@/lib/cotizador/routes";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[60vh] items-center justify-center px-margin-mobile py-20 md:px-margin-desktop">
        <div className="max-w-lg space-y-5 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-primary-strong">
            <Icon name="travel_explore" className="text-3xl" />
          </div>
          <p className="font-label-caps text-xs uppercase tracking-wider text-on-surface-variant">Error 404</p>
          <h1 className="font-headline-md text-3xl font-bold text-ink">No encontramos esta página</h1>
          <p className="text-sm text-on-surface-variant">
            El link puede estar mal escrito o la página ya no existe. Podés volver al inicio o armar tu cotización.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <ButtonLink href="/" icon="arrow_forward" className="px-7 py-3.5">
              Ir al inicio
            </ButtonLink>
            <ButtonLink href={COTIZADOR_PATH} variant="outline" className="px-7 py-3.5">
              Cotizá tu vivienda
            </ButtonLink>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
