"use client";

import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { hasAdminSession } from "@/lib/admin/services";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/admin/login";
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [checked, setChecked] = useState(isLogin);

  useEffect(() => {
    if (isLogin) {
      return;
    }

    if (!hasAdminSession()) {
      router.replace("/admin/login");
      return;
    }
    const timer = window.setTimeout(() => setChecked(true), 0);
    return () => window.clearTimeout(timer);
  }, [isLogin, router]);

  if (isLogin) {
    return <>{children}</>;
  }

  if (!checked) {
    return <main className="flex min-h-screen items-center justify-center bg-background text-on-surface-variant">Verificando sesión...</main>;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
