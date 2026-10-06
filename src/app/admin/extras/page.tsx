"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmActionDialog } from "@/components/admin/ConfirmActionDialog";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getAdminExtras, setExtraActive } from "@/lib/admin/services";
import type { Extra } from "@/lib/cotizador/types";

export default function ExtrasPage() {
  const [extras, setExtras] = useState<Extra[]>(() => getAdminExtras());
  const [extraToDeactivate, setExtraToDeactivate] = useState<Extra>();
  useEffect(() => { const timer = window.setTimeout(() => setExtras(getAdminExtras()), 0); return () => window.clearTimeout(timer); }, []);
  return <div className="mx-auto max-w-6xl"><AdminPageHeader title="Extras" description="Administrá los adicionales que se pueden sumar a una cotización." action={<Link href="/admin/extras/nueva"><Button leadingIcon="add" className="px-4 py-3">Nuevo extra</Button></Link>} /><Card>{extras.map((extra) => <div key={extra.id} className="flex flex-col gap-3 border-b border-outline-variant/40 px-5 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-ink">{extra.title}</h3><span className={`rounded px-2 py-1 text-xs font-bold ${extra.active ? "bg-positive-surface text-positive-strong" : "bg-secondary-container text-secondary"}`}>{extra.active ? "Activo" : "Inactivo"}</span></div><p className="mt-1 text-sm text-on-surface-variant">{extra.description || "Sin descripción cargada."}</p><p className="mt-2 text-xs font-semibold uppercase tracking-wider text-outline">USD {extra.price.toLocaleString("es-AR")} · {extra.priceType === "per_m2" ? "por m²" : "precio fijo"}</p></div><div className="flex shrink-0 gap-2"><Link href={`/admin/extras/${extra.id}`}><Button variant="outline" leadingIcon="edit" className="px-3 py-2">Editar</Button></Link><Button variant="outline" leadingIcon={extra.active ? "visibility_off" : "visibility"} className="px-3 py-2" onClick={() => { if (extra.active) setExtraToDeactivate(extra); else { setExtraActive(extra.id, true); setExtras(getAdminExtras()); toast.success("Extra activado."); } }}>{extra.active ? "Desactivar" : "Activar"}</Button></div></div>)}{extras.length === 0 && <p className="p-5 text-sm text-on-surface-variant">Todavía no hay extras cargados.</p>}</Card><ConfirmActionDialog open={Boolean(extraToDeactivate)} onOpenChange={(open) => { if (!open) setExtraToDeactivate(undefined); }} title="¿Desactivar extra?" description="El extra seguirá existiendo y sus relaciones actuales se conservarán." confirmLabel="Desactivar" onConfirm={() => { if (extraToDeactivate) { setExtraActive(extraToDeactivate.id, false); setExtras(getAdminExtras()); toast.success("Extra desactivado."); } setExtraToDeactivate(undefined); }} /></div>;
}
