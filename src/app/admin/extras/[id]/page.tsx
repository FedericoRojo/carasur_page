"use client";
import { use, useEffect, useState } from "react";
import { ExtraForm } from "@/components/admin/ExtraForm";
import { getAdminExtras } from "@/lib/admin/services";
import type { Extra } from "@/lib/cotizador/types";
export default function ExtraDetailPage({ params }: PageProps<"/admin/extras/[id]">) {
  const { id } = use(params);
  const [extra, setExtra] = useState<Extra>();
  useEffect(() => { const timer = window.setTimeout(() => setExtra(getAdminExtras().find((item) => item.id === id)), 0); return () => window.clearTimeout(timer); }, [id]);
  if (!extra) return <main className="text-sm text-on-surface-variant">Cargando extra...</main>;
  return <ExtraForm extra={extra} />;
}
