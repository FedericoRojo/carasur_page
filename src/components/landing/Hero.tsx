import { getImageProps } from "next/image";

import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import { COTIZADOR_PATH } from "@/lib/cotizador/routes";

interface PhotoFile {
  src: string;
  width: number;
  height: number;
}

/**
 * Fotos de fondo del hero, desde `public/`: una horizontal para desktop y una vertical para mobile.
 * Cada pantalla descarga solo la suya. En `null` se muestra un recuadro que marca dónde va.
 */
const HERO_PHOTO: { alt: string; desktop: PhotoFile; mobile: PhotoFile } | null = {
  alt: "Vivienda modular terminada de Cara Sur",
  desktop: { src: "/hero-obra.jpg", width: 2560, height: 1440 },
  mobile: { src: "/hero-mobile.jpg", width: 1080, height: 1920 },
};

/** Desde este ancho se usa la foto de desktop (el breakpoint `lg` de Tailwind). */
const DESKTOP_MEDIA = "(min-width: 1024px)";

export function Hero() {
  return (
    // La foto ocupa todo el hero y se oscurece donde va el texto: arriba en mobile (la foto vertical
    // tiene cielo arriba y la casa abajo) y a la izquierda en desktop. En desktop el hero toma la
    // proporción de la foto (16:9) para mostrarla entera, hasta 700px de alto: en pantallas más anchas
    // se recorta arriba y abajo (la foto actual pierde detalle si se muestra más grande). Si se cambia
    // la foto, actualizar `lg:aspect-[…]`.
    <section className="relative min-h-[560px] h-[80svh] max-h-[720px] lg:h-auto lg:min-h-0 lg:max-h-[700px] lg:aspect-video w-full overflow-hidden bg-ink">
      <HeroPhoto placeholderClassName="justify-end pb-16 lg:justify-center lg:items-end lg:pb-0 lg:pr-[15%]" />

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-ink/85 via-ink/40 via-45% to-transparent to-65% lg:bg-linear-to-r lg:from-ink/85 lg:via-ink/50 lg:via-50% lg:to-transparent lg:to-100%"
      />

      <div className="relative z-10 h-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-10 lg:pt-0 flex flex-col justify-start lg:justify-center">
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
function HeroPhoto({ placeholderClassName }: { placeholderClassName?: string }) {
  if (HERO_PHOTO) {
    // `<picture>` elige la foto por ancho de pantalla. Sin `preload` ni `loading="eager"`, que harían
    // bajar las dos; `fetchPriority` adelanta solo la que se usa. La de desktop va con calidad 90
    // (el default, 75, se nota en pantallas grandes; tiene que estar en `images.qualities`).
    const common = { alt: HERO_PHOTO.alt, sizes: "100vw", fetchPriority: "high" as const };
    const {
      props: { srcSet: desktop },
    } = getImageProps({ ...common, ...HERO_PHOTO.desktop, quality: 90 });
    const {
      props: { srcSet: mobile, ...rest },
    } = getImageProps({ ...common, ...HERO_PHOTO.mobile });

    return (
      <picture>
        <source media={DESKTOP_MEDIA} srcSet={desktop} />
        <img {...rest} alt={HERO_PHOTO.alt} srcSet={mobile} className="absolute inset-0 h-full w-full object-cover lg:object-[center_25%]" />
      </picture>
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
