"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { fetchAdminCatalog, updateAdminSettings } from "@/lib/admin/api-client";
import type { Catalog } from "@/lib/cotizador/types";

export default function ConfiguracionPage() {
  const [catalog, setCatalog] = useState<Catalog>();
  const [minValue, setMinValue] = useState("");
  const [increment, setIncrement] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAdminCatalog()
      .then((data) => {
        if (active) {
          setCatalog(data);
          setMinValue(String(data.surfaceConfig.minValue));
          setIncrement(String(data.surfaceConfig.increment));
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error("Error loading settings:", err);
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedMin = Number(minValue);
    const parsedIncrement = Number(increment);
    if (!Number.isFinite(parsedMin) || parsedMin <= 0 || parsedMin > 1000) {
      return toast.error("El mínimo debe ser un número mayor a cero y razonable.");
    }
    if (!Number.isFinite(parsedIncrement) || parsedIncrement <= 0 || parsedIncrement > 1000) {
      return toast.error("El incremento debe ser un número mayor a cero y razonable.");
    }

    setSubmitting(true);
    try {
      await updateAdminSettings({ minValue: parsedMin, increment: parsedIncrement });
      toast.success("Configuración de superficie guardada.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar la configuración.");
    } finally {
      setSubmitting(false);
    }
  }

  const defaultLine = catalog?.lines.find((line) => line.id === catalog.defaultLineId);

  return (
    <div className="mx-auto max-w-3xl">
      <AdminPageHeader title="Configuración" description="Parámetros generales utilizados por el cotizador." />
      {loading ? (
        <Card className="p-6 text-sm text-on-surface-variant">Cargando configuración...</Card>
      ) : (
        <Card className="p-5 sm:p-6">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-outline">Línea predeterminada</p>
              <p className="mt-1 font-semibold text-ink">{defaultLine?.name ?? catalog?.defaultLineId}</p>
            </div>
            <TextField
              label="Superficie mínima (m²)"
              type="number"
              min="0.1"
              step="0.1"
              value={minValue}
              onChange={(event) => setMinValue(event.target.value)}
            />
            <TextField
              label="Incremento de superficie (m²)"
              type="number"
              min="0.1"
              step="0.1"
              value={increment}
              onChange={(event) => setIncrement(event.target.value)}
              hint="El cotizador ofrecerá superficies en pasos de este valor."
            />
            <div className="flex flex-wrap gap-3">
              <Button type="submit" leadingIcon="save" className="px-4 py-3" disabled={submitting}>
                {submitting ? "Guardando..." : "Guardar configuración"}
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
}
