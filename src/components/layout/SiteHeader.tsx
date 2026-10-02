"use client";

import { useState, useEffect, useRef, useCallback } from "react";

import { whatsappLink } from "@/config/site";
import { BrandLogo } from "./BrandLogo";
import { NavLink } from "./NavLink";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/** Secciones de la landing. Con `/` delante para que funcionen también desde el cotizador. */
const NAV_LINKS = [
  { href: "/#lineas", label: "Líneas" },
  { href: "/#obras", label: "Obras" },
  { href: "/#planos", label: "Planos" },
  { href: "/#nosotros", label: "Nosotros" },
];

export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  // Handle scroll effect on header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle escape key to close menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closeMenu();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Focus trap and restore focus on close
  useEffect(() => {
    if (isOpen) {
      lastFocusedRef.current = document.activeElement as HTMLElement;
      // Focus first focusable element in menu
      setTimeout(() => {
        menuRef.current?.querySelector<HTMLElement>('a, button')?.focus();
      }, 0);
      
      // Prevent body scroll
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      // Restore focus to hamburger button
      setTimeout(() => {
        buttonRef.current?.focus();
      }, 0);
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Handle click outside menu to close
  const handleOverlayClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closeMenu();
    }
  }, []);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleNavClick = useCallback(() => {
    closeMenu();
  }, [closeMenu]);

  return (
    <nav
      id="site-header"
      className={cn(
        "relative w-full border-b border-outline-variant/60 transition-all duration-300 print:hidden fixed top-0 z-50",
        "bg-background",
        isScrolled && "shadow-sm"
      )}
    >
      <div className="flex justify-between items-center h-16 max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        {/* Logo */}
        <NavLink href="/" className="hover:opacity-80 transition-opacity flex-shrink-0">
          <BrandLogo className="h-12" priority />
        </NavLink>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <NavLink
                  href={link.href}
                  className="font-label-caps text-label-caps uppercase text-on-surface-variant hover:text-primary-strong transition-colors"
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener"
            className="bg-primary px-6 py-2.5 rounded font-body-md text-sm font-semibold hover:bg-primary-hover transition-colors flex-shrink-0"
          >
            <span className="text-knockout-page">Consulta</span>
          </a>
        </div>

        {/* Mobile Hamburger Button */}
        <button
          ref={buttonRef}
          type="button"
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg text-on-surface-variant hover:bg-surface-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={() => setIsOpen(true)}
          aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          {isOpen ? (
            <Icon name="close" className="text-2xl" aria-hidden="true" />
          ) : (
            <Icon name="menu" className="text-2xl" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/50 md:hidden animate-fade-in"
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
      )}

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div
          ref={menuRef}
          id="mobile-menu"
          className={cn(
            "fixed top-16 right-0 left-0 md:hidden z-50 bg-background border-t border-outline-variant/60 shadow-lg animate-slide-down",
            "max-h-[calc(100vh-4rem)] overflow-y-auto"
          )}
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
        >
        <div className="px-margin-mobile py-6 flex flex-col gap-4">
          <ul className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <NavLink
                  href={link.href}
                  onClick={handleNavClick}
                  className="block px-4 py-3 rounded-lg font-label-caps text-label-caps uppercase text-on-surface-variant hover:bg-surface-container hover:text-primary-strong transition-colors"
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener"
            onClick={handleNavClick}
            className="bg-primary px-6 py-3.5 rounded-lg font-body-md text-sm font-semibold hover:bg-primary-hover transition-colors text-center text-knockout-page"
          >
            Consulta
          </a>
        </div>
      </div>
      )}
    </nav>
  );
}