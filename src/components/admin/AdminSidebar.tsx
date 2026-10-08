"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { Icon } from "@/components/ui/Icon";
import { logoutAdmin } from "@/lib/admin/api-client";
import { cn } from "@/lib/cn";

const NAV_ITEMS = [
  { href: "/admin/lineas", label: "Líneas", icon: "view_list" },
  { href: "/admin/caracteristicas", label: "Características", icon: "tune" },
  { href: "/admin/extras", label: "Extras", icon: "add_circle" },
  { href: "/admin/obras", label: "Galería de obras", icon: "photo_library" },
  { href: "/admin/planos", label: "Planos", icon: "architecture" },
  { href: "/admin/configuracion", label: "Configuración", icon: "settings" },
];

export function AdminSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await logoutAdmin();
    router.replace("/admin/login");
  }

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-ink/30 lg:hidden"
          onClick={onClose}
          aria-label="Cerrar menú"
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex h-screen w-72 -translate-x-full flex-col border-r border-outline-variant/70 bg-surface-container-lowest transition-transform lg:translate-x-0",
          open && "translate-x-0",
        )}
        aria-label="Navegación administrativa"
      >
        <div className="flex h-20 items-center justify-between border-b border-outline-variant/70 px-6">
          <Link href="/admin/lineas" className="font-headline-sm text-xl font-bold text-ink" onClick={onClose}>
            Cara Sur <span className="text-primary">/</span>
          </Link>
          <button
            type="button"
            className="rounded p-2 text-on-surface-variant hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
            onClick={onClose}
            aria-label="Cerrar menú"
          >
            <Icon name="close" />
          </button>
        </div>
        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-[0.16em] text-outline">Contenido</p>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded px-3 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  active ? "bg-primary-container text-on-primary-container" : "text-on-surface-variant hover:bg-surface-container",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon name={item.icon} className="text-xl" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-1 border-t border-outline-variant/70 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded px-3 py-3 text-sm font-semibold text-on-surface-variant hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Icon name="open_in_new" className="text-xl" />
            Ver sitio
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded px-3 py-3 text-left text-sm font-semibold text-on-surface-variant hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Icon name="logout" className="text-xl" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
