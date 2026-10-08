"use client";

import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { hasAdminSession } from "@/lib/admin/api-client";
import { Toaster } from "sonner";

/** Marco del panel: verifica la sesión, y muestra la barra lateral y el encabezado. */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/admin/login";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [checkedPath, setCheckedPath] = useState<string | null>(null);
  const toasterProps = {
    closeButton: true,
    duration: 4000,
    position: "top-right" as const,
    richColors: true,
    toastOptions: {
      closeButtonAriaLabel: "Cerrar notificación",
    },
  };

  // La seguridad real la da la API (`requireAdmin`); esto solo evita mostrar el panel sin sesión.
  useEffect(() => {
    if (isLogin) return;

    let cancelled = false;
    hasAdminSession().then((authenticated) => {
      if (cancelled) return;
      if (authenticated) setCheckedPath(pathname);
      else router.replace("/admin/login");
    });
    return () => {
      cancelled = true;
    };
  }, [isLogin, pathname, router]);

  if (isLogin) {
    return <><Toaster {...toasterProps} />{children}</>;
  }

  if (checkedPath === null) {
    return <main className="flex min-h-screen items-center justify-center bg-background text-on-surface-variant">Verificando sesión...</main>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Toaster {...toasterProps} />
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex h-screen min-w-0 flex-1 flex-col lg:ml-72">
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
