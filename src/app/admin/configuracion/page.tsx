"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { getAdminCatalog, updateSurfaceConfig } from "@/lib/admin/services";
import type { SurfaceConfig } from "@/lib/cotizador/types";

export default function ConfiguracionPage() {
  const [config, setConfig] = useState<SurfaceConfig>(() => getAdminCatalog().surfaceConfig);
  const [minValue, setMinValue] = useState(String(config.minValue));
  const [increment, setIncrement] = useState(String(config.increment));
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = getAdminCatalog().surfaceConfig;
      setConfig(next);
      setMinValue(String(next.minValue));
      setIncrement(String(next.increment));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedMin = Number(minValue);
    const parsedIncrement = Number(increment);
    if (!Number.isFinite(parsedMin) || parsedMin <= 0 || parsedMin > 1000) return toast.error("El mínimo debe ser un número mayor a cero y razonable.");
    if (!Number.isFinite(parsedIncrement) || parsedIncrement <= 0 || parsedIncrement > 1000) return toast.error("El incremento debe ser un número mayor a cero y razonable.");
    try {
      const next = { ...config, minValue: parsedMin, increment: parsedIncrement };
      updateSurfaceConfig(next);
      setConfig(next);
      toast.success("Configuración de superficie guardada.");
      window.history.back();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar la configuración.");
    }
  }
  return <div className="mx-auto max-w-3xl"><AdminPageHeader title="Configuración" description="Parámetros generales utilizados por el cotizador." /><Card className="p-5 sm:p-6"><form onSubmit={submit} className="space-y-5"><div><p className="text-xs font-bold uppercase tracking-wider text-outline">Línea predeterminada</p><p className="mt-1 font-semibold text-ink">{getAdminCatalog().lines.find((line) => line.id === getAdminCatalog().defaultLineId)?.name ?? getAdminCatalog().defaultLineId}</p></div><TextField label="Superficie mínima (m²)" type="number" min="0.1" step="0.1" value={minValue} onChange={(event) => setMinValue(event.target.value)} /><TextField label="Incremento de superficie (m²)" type="number" min="0.1" step="0.1" value={increment} onChange={(event) => setIncrement(event.target.value)} hint="El cotizador ofrecerá superficies en pasos de este valor." /><div className="flex flex-wrap gap-3"><Button type="submit" leadingIcon="save" className="px-4 py-3">Guardar configuración</Button></div></form></Card></div>;
}
