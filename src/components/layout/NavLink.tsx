"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";

interface NavLinkProps {
  href: string; // ej: "/#planos"
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function NavLink({ href, children, className, onClick }: NavLinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();

      const url = new URL(href, window.location.origin);
      const hash = url.hash; // "#planos"
      const targetPath = url.pathname; // "/"

      const scrollToElement = () => {
        const element = document.querySelector(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };

      // Si estamos en la misma página (pathname coincide), solo hacemos scroll
      if (pathname === targetPath || (targetPath === "/" && pathname === "/")) {
        scrollToElement();
        // Actualizar hash sin recargar (para que se pueda compartir/copiar URL)
        if (window.location.hash !== hash) {
          history.pushState(null, "", hash);
        }
      } else {
        // Navegamos a la página y el scroll ocurrirá al cargar (por scroll-mt-4 en las secciones)
        router.push(href);
      }

      // Call optional external onClick (e.g., to close mobile menu)
      onClick?.();
    },
    [href, pathname, router, onClick]
  );

  return (
    <a
      href={href}
      onClick={handleClick}
      className={className}
    >
      {children}
    </a>
  );
}