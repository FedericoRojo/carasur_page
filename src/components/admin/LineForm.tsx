"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminPageHeader } from "./AdminPageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { createLine, updateLine } from "@/lib/admin/services";
import type { Line } from "@/lib/cotizador/types";
import { toast } from "sonner";

export function LineForm({ line }: { line?: Line }) {
  const router = useRouter();
  const [name, setName] = useState(line?.name ?? "");
  const [price, setPrice] = useState(line?.pricePerDimension == null ? "" : String(line.pricePerDimension));
  const [photo, setPhoto] = useState(line?.photo ?? "/casa.png");
  const [description, setDescription] = useState(line?.description ?? "");
  const [active, setActive] = useState(line?.active ?? true);
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();
    const parsedPrice = price.trim() === "" ? null : Number(price);
    if (!trimmedName) return toast.error("El nombre es obligatorio.");
    if (!trimmedDescription) return toast.error("La descripción es obligatoria.");
    if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) return toast.error("Ingresá un precio válido o dejalo vacío para precio a medida.");
    const input = { name: trimmedName, pricePerDimension: parsedPrice, photo: photo.trim() || "/casa.png", description: trimmedDescription, active };
    try {
      if (line) updateLine(line.id, input);
      else createLine(input);
      toast.success(line ? "Línea actualizada." : "Línea creada.");
      router.back();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar la línea.");
    }
  }

  return <div className="mx-auto max-w-4xl">
    <AdminPageHeader title={line ? `Editar ${line.name}` : "Nueva línea"} description="Configurá los datos que verá el equipo y el cotizador." />
    <Card className="p-5 sm:p-6">
      <form onSubmit={submit} className="space-y-5">
        <TextField label="Nombre" value={name} onChange={(event) => setName(event.target.value)} />
        <TextField label="Precio por m² (USD)" type="number" min="0" step="1" value={price} onChange={(event) => setPrice(event.target.value)} hint="Dejalo vacío para una línea a presupuestar." />
        <TextField label="Foto (URL o path)" value={photo} onChange={(event) => setPhoto(event.target.value)} />
        <div className="space-y-1.5"><label htmlFor="line-description" className="block text-sm font-semibold text-ink">Descripción</label><textarea id="line-description" required value={description} onChange={(event) => setDescription(event.target.value)} className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2.5 text-sm text-ink focus:border-primary focus:ring-2 focus:ring-primary" rows={4} /></div>
        <label className="flex items-center gap-3 text-sm font-semibold text-ink"><input type="checkbox" checked={active} onChange={(event) => setActive(event.target.checked)} className="rounded border-outline" /> Activa</label>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" leadingIcon="save" className="px-4 py-3">Guardar línea</Button>
          <Button type="button" variant="outline" onClick={() => router.push("/admin/lineas")} className="px-4 py-3">Cancelar</Button>
        </div>
      </form>
    </Card>
  </div>;
}
