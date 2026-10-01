import Link from "next/link";

import { whatsappLink } from "@/config/site";
import { BrandLogo } from "./BrandLogo";

/** Secciones de la landing. Con `/` delante para que funcionen también desde el cotizador. */
const NAV_LINKS = [
  { href: "/#lineas", label: "Líneas" },
  { href: "/#obras", label: "Obras" },
  { href: "/#planos", label: "Planos" },
  { href: "/#nosotros", label: "Nosotros" },
];

export function SiteHeader() {
  return (
    <nav
      id="site-header"
      className="bg-background relative w-full border-b border-outline-variant/60 transition-all duration-300 print:hidden"
    >
      <div className="flex justify-between items-center h-16 max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        <Link href="/" className="hover:opacity-80 transition-opacity">
          <BrandLogo className="h-12" priority />
        </Link>
        <div className="flex items-center gap-8">
          <ul className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant hover:text-primary-strong transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener"
            className="bg-primary px-6 py-2.5 rounded font-body-md text-sm font-semibold hover:bg-primary-hover transition-colors"
          >
            <span className="text-knockout-page">Consulta</span>
          </a>
        </div>
      </div>
    </nav>
  );
}
