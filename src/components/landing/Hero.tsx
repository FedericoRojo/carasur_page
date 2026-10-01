import Image from "next/image";

import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { COTIZADOR_PATH } from "@/lib/cotizador/routes";

const HERO_IMAGE = "/casa.png";

const STATS = [
  { value: "60-90", label: "Días de fabricación" },
  { value: "100%", label: "Aislación térmica" },
  { value: "0%", label: "Imprevistos en obra" },
];

export function Hero() {
  return (
    <section className="bg-background">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-16 md:py-24 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-16 items-center">
        <div className="flex flex-col gap-6">
          <span className="self-start inline-flex items-center gap-2 rounded-full bg-primary-container text-on-primary-container px-3 py-1.5 font-label-caps text-[11px] uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
            Industria modular
          </span>

          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg font-bold uppercase text-ink">
            Cara Sur
            <span className="block text-primary-strong">— Casas modulares.</span>
          </h1>

          <p className="text-body-lg text-on-surface-variant max-w-xl">
            Arquitectura contemporánea para habitar cualquier paisaje. Eficiencia bioclimática, precisión
            industrial y entrega llave en mano en tiempos récord.
          </p>

          <div className="flex flex-wrap gap-3">
            <ButtonLink href={COTIZADOR_PATH} icon="arrow_forward" className="px-7 py-3.5">
              Cotizá tu casa
            </ButtonLink>
            <ButtonLink href="#lineas" variant="outline" className="px-7 py-3.5 bg-surface-container-lowest">
              Ver líneas
            </ButtonLink>
          </div>

          <dl className="grid grid-cols-3 gap-4 border-t border-outline-variant/60 pt-6 mt-2">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1">
                <dt className="text-xs text-on-surface-variant">{stat.label}</dt>
                <dd className="font-headline-sm text-2xl font-bold text-ink">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="relative aspect-4/5 max-h-[560px] w-full overflow-hidden rounded-2xl bg-surface-container-high shadow-xl ring-1 ring-outline-variant/60">
            <Image
              src={HERO_IMAGE}
              alt="Módulo Cara Sur con revestimiento negro y marco de madera iluminado"
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover"
            />
          </div>

          <div className="absolute -bottom-6 left-4 right-4 sm:right-auto sm:-left-6 sm:max-w-xs flex items-start gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-lg ring-1 ring-outline-variant/60">
            <span className="w-9 h-9 shrink-0 rounded-full bg-primary-container text-primary-strong flex items-center justify-center">
              <Icon name="verified" className="text-xl" />
            </span>
            <div>
              <span className="font-label-caps text-[11px] uppercase tracking-wider text-ink block mb-1">
                Implantación rápida
              </span>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Se instala en 48 hs sobre pilotes, sin alterar el entorno natural.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
