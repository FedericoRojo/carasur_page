import Image from "next/image";

import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { COTIZADOR_PATH } from "@/lib/cotizador/routes";

/**
 * Foto de fondo del hero, desde `public/`. En `null` se muestra un recuadro que marca dónde va.
 */
const HERO_PHOTO: { src: string; alt: string } | null = {
  src: "/hero-obra.jpeg",
  alt: "Vivienda modular terminada de Cara Sur",
};

export function Hero() {
  return (
    // La foto ocupa todo el hero; se oscurece hacia abajo (mobile) o hacia la izquierda (desktop)
    // para que el texto se lea encima. En desktop el hero toma la proporción de la foto (2560x1268)
    // para mostrarla entera, sin recortes: si se cambia la foto, actualizar `lg:aspect-[…]`.
    <section className="relative min-h-[560px] h-[80svh] max-h-[720px] lg:h-auto lg:min-h-0 lg:max-h-none lg:aspect-[2560/1268] w-full overflow-hidden bg-ink">
      <HeroPhoto
        sizes="100vw"
        placeholderClassName="justify-start pt-16 lg:justify-center lg:items-end lg:pt-0 lg:pr-[15%]"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/40 to-transparent lg:bg-linear-to-r lg:from-ink/85 lg:via-ink/50"
      />

      <div className="relative z-10 h-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pb-8 lg:pb-0 flex flex-col justify-end lg:justify-center">
        <div className="flex flex-col items-start gap-5 lg:max-w-xl">
          <Eyebrow />

          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg font-bold uppercase text-white">
            Cara Sur
            <span className="flex items-center gap-3 text-primary">
              <span className="w-8 h-1 shrink-0 bg-primary" aria-hidden="true" />
              Casas modulares.
            </span>
          </h1>

          <Tagline className="text-white/90" />

          <div className="flex flex-wrap gap-3">
            <ButtonLink href={COTIZADOR_PATH} icon="arrow_forward" className="px-7 py-3.5">
              Cotizá tu próxima vivienda
            </ButtonLink>

            <ButtonLink
              href="#lineas"
              variant="outline"
              className="px-7 py-3.5 bg-white/10 border-white/30 text-white hover:bg-white hover:text-ink"
            >
              Ver líneas
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

function Eyebrow() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-sage-container text-sage px-3 py-1.5 font-label-caps text-[11px] uppercase tracking-wider">
      <span className="w-1.5 h-1.5 rounded-full bg-sage" aria-hidden="true" />
      Industria modular
    </span>
  );
}

function Tagline({ className }: { className?: string }) {
  return (
    <p className={cn("max-w-md text-body-lg text-pretty", className)}>
      Fabricamos viviendas modulares con <strong className="font-semibold">estructura de acero</strong>,{" "}
      <strong className="font-semibold">máxima aislación</strong> y entrega{" "}
      <strong className="font-semibold">lista para habitar</strong>.
    </p>
  );
}

/** Llena su contenedor (que tiene que ser `relative`): la foto, o el recuadro que marca dónde va. */
function HeroPhoto({ sizes, placeholderClassName }: { sizes: string; placeholderClassName?: string }) {
  if (HERO_PHOTO) {
    // En mobile el recorte se centra en la casa grande (a la derecha de la foto).
    return (
      <Image
        src={HERO_PHOTO.src}
        alt={HERO_PHOTO.alt}
        fill
        priority
        sizes={sizes}
        className="object-cover object-[65%_center] lg:object-center"
      />
    );
  }

  return (
    <div
      className={cn(
        "absolute inset-0 flex flex-col items-center gap-3 border-outline-variant bg-surface-container-high px-6 text-center text-on-surface-variant",
        placeholderClassName,
      )}
    >
      <Icon name="home" className="text-6xl" />
      <span className="text-sm font-semibold tracking-wide">[FOTO]</span>
    </div>
  );
}
