"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Toaster } from "sonner";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toasterProps = {
    closeButton: true,
    duration: 4000,
    position: "top-right" as const,
    richColors: true,
    toastOptions: {
      closeButtonAriaLabel: "Cerrar notificación",
    },
  };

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
