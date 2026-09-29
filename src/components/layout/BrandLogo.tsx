import Image from "next/image";

import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";

/*
 * El logo tiene fondo crema opaco (#EFEBE5): apoyarlo siempre sobre `bg-background`
 * para que se funda con la página. Se sirve sin optimizar porque la conversión a WebP
 * altera levemente el crema y deja un recuadro visible.
 */
const LOGO = { src: "/logo.png", width: 308, height: 329 };

interface BrandLogoProps {
  /** Alto del logo (clase de Tailwind); el ancho se ajusta solo. */
  className?: string;
  priority?: boolean;
}

export function BrandLogo({ className = "h-16", priority }: BrandLogoProps) {
  return (
    <Image
      src={LOGO.src}
      width={LOGO.width}
      height={LOGO.height}
      alt={siteConfig.legalName}
      priority={priority}
      unoptimized
      className={cn("w-auto", className)}
    />
  );
}
