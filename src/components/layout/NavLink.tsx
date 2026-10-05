"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export function NavLink({
  href,
  children,
  className,
  onClick,
}: NavLinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();

      const url = new URL(href, window.location.origin);
      const targetPath = url.pathname;
      const hash = url.hash;

      // No hay hash: navegación normal
      if (!hash) {
        onClick?.();
        router.push(href);
        return;
      }

      const scrollToElement = () => {
        const id = hash.slice(1);
        const element = document.getElementById(id);

        if (!element) return;

        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      };

      // Estamos en la página destino
      if (pathname === targetPath) {
        scrollToElement();

        // Actualizamos la URL sin recargar
        if (window.location.hash !== hash) {
          window.history.pushState(null, "", hash);
        }
      } else {
        // Primero navegamos y luego buscamos el elemento
        router.push(href);
      }

      onClick?.();
    },
    [href, pathname, router, onClick]
  );

  return (
    <a href={href} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}