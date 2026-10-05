import Image from "next/image";

import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { COTIZADOR_PATH } from "@/lib/cotizador/routes";

const HERO_IMAGE = "/Untitled design.png";


export function Hero() {
  return (
    <section className="bg-white">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-10 md:py-14 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-12 items-center">
        <div className="flex flex-col gap-5">
          <span className="self-start inline-flex items-center gap-2 rounded-full bg-primary-container text-on-primary-container px-3 py-1.5 font-label-caps text-[11px] uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
            Industria modular
          </span>

          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg font-bold uppercase text-ink">
            Cara Sur
            <span className="block text-primary-strong">— Casas modulares.</span>
          </h1>
          
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={COTIZADOR_PATH} icon="arrow_forward" className="px-7 py-3.5">
              Cotizá tu vivienda
            </ButtonLink>
            <ButtonLink href="#lineas" variant="outline" className="px-7 py-3.5 bg-surface-container-lowest">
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
    </section>
  );
}
