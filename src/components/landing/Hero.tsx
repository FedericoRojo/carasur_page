import Image from "next/image";

import { ButtonLink } from "@/components/ui/Button";
import { COTIZADOR_PATH } from "@/lib/cotizador/routes";

const HERO_IMAGE = "/Untitled.jpeg";


export function Hero() {
  return (
    <section className="bg-white">
      {/* MOBILE */}
      <div className="lg:hidden">
        <div className="relative w-full overflow-hidden bg-white">
          <div className="relative h-[58vh] max-h-[520px] w-full">
            <Image
              src={HERO_IMAGE}
              alt="Módulo Cara Sur con revestimiento negro y marco de madera iluminado"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />

            {/* Gradiente */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/30 to-transparent"
            />

            {/* Contenido */}
            <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-5 px-margin-mobile pb-7">
              <span className="self-start inline-flex items-center gap-2 rounded-full bg-sage-container text-sage px-3 py-1.5 font-label-caps text-[11px] uppercase tracking-wider">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-sage"
                  aria-hidden="true"
                />
                Industria modular
              </span>

              <h1 className="font-display-lg text-display-lg-mobile font-bold uppercase text-white">
                Cara Sur
                <span className="block text-primary">
                  — Casas modulares.
                </span>
              </h1>

              <div className="flex flex-wrap gap-3">
                <ButtonLink
                  href={COTIZADOR_PATH}
                  icon="arrow_forward"
                  className="px-7 py-3.5"
                >
                  Cotizá tu vivienda
                </ButtonLink>

                <ButtonLink
                  href="#lineas"
                  variant="outline"
                  className="px-7 py-3.5 bg-white/10 border-white/30 text-white"
                >
                  Ver líneas
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DESKTOP */}
      <div className="hidden lg:block">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-10 md:py-14 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-12 items-center">
          <div className="flex flex-col gap-5">
            <span className="self-start inline-flex items-center gap-2 rounded-full bg-sage-container text-sage px-3 py-1.5 font-label-caps text-[11px] uppercase tracking-wider">
              <span
                className="w-1.5 h-1.5 rounded-full bg-sage"
                aria-hidden="true"
              />
              Industria modular
            </span>

            <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg font-bold uppercase text-ink">
              Cara Sur
              <span className="block text-primary-strong">
                — Casas modulares.
              </span>
            </h1>

            <div className="flex flex-wrap gap-3">
              <ButtonLink
                href={COTIZADOR_PATH}
                icon="arrow_forward"
                className="px-7 py-3.5"
              >
                Cotizá tu vivienda
              </ButtonLink>

              <ButtonLink
                href="#lineas"
                variant="outline"
                className="px-7 py-3.5 bg-surface-container-lowest"
              >
                Ver líneas
              </ButtonLink>
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-4/5 max-h-[480px] w-full overflow-hidden rounded-2xl">
              <Image
                src={HERO_IMAGE}
                alt="Módulo Cara Sur con revestimiento negro y marco de madera iluminado"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}