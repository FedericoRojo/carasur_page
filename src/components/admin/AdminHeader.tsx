"use client";

import { usePathname } from "next/navigation";

import { Icon } from "@/components/ui/Icon";

const SECTION_NAMES: Record<string, string> = {
  "/admin/lineas": "Líneas",
  "/admin/caracteristicas": "Características",
  "/admin/extras": "Extras",
  "/admin/configuracion": "Configuración",
};

export function AdminHeader({ onMenuClick }: { onMenuClick: () => void }) {
  const pathname = usePathname();
  const sectionName = SECTION_NAMES[pathname] ?? "Administración";

  return (
    <header className="flex min-h-20 items-center justify-between border-b border-outline-variant/70 bg-surface-container-lowest px-5 sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded p-2 text-on-surface-variant hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
          aria-label="Abrir menú"
        >
          <Icon name="menu" />
        </button>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-strong">Panel admin</p>
          <h1 className="font-headline-sm text-xl font-semibold text-ink">{sectionName}</h1>
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm text-on-surface-variant">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container text-primary-strong">
          <Icon name="person" />
        </span>
        <span className="hidden sm:inline">Administrador</span>
      </div>
    </header>
  );
}
