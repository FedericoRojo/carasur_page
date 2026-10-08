"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AdminPageHeader } from "./AdminPageHeader";
import { ImageField } from "./ImageField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { createAdminLine, updateAdminLine, uploadAdminImage } from "@/lib/admin/api-client";
import type { Line } from "@/lib/cotizador/types";

export function LineForm({ line }: { line?: Line }) {
  const router = useRouter();
  const [name, setName] = useState(line?.name ?? "");
  const [price, setPrice] = useState(line?.pricePerDimension == null ? "" : String(line.pricePerDimension));
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [description, setDescription] = useState(line?.description ?? "");
  const [active, setActive] = useState(line?.active ?? true);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedDescription = description.trim() || null;
    const parsedPrice = price.trim() === "" ? null : Number(price);

    if (!trimmedName) return toast.error("El nombre es obligatorio.");
    if (parsedPrice !== null && (!Number.isInteger(parsedPrice) || parsedPrice < 0)) {
      return toast.error("Ingresá un precio entero válido o dejalo vacío para precio a medida.");
    }

    setSubmitting(true);
    try {
      // Solo se manda photoKey si hay una imagen nueva; sin él, el servidor conserva la actual.
      const photoKey = selectedFile ? (await uploadAdminImage(selectedFile)).key : undefined;

      const input = {
        name: trimmedName,
        pricePerDimension: parsedPrice,
        photoKey,
        description: trimmedDescription,
        active,
      };

      if (line) {
        await updateAdminLine(line.id, input);
      } else {
        await createAdminLine(input);
      }
      toast.success(line ? "Línea actualizada." : "Línea creada.");
      router.push("/admin/lineas");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar la línea.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <AdminPageHeader
        title={line ? `Editar ${line.name}` : "Nueva línea"}
        description="Configurá los datos que verá el equipo y el cotizador."
      />
      <Card className="p-5 sm:p-6">
        <form onSubmit={submit} className="space-y-5">
          <TextField label="Nombre" value={name} onChange={(event) => setName(event.target.value)} />
          <TextField
            label="Precio por m² (USD)"
            type="number"
            min="0"
            step="1"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            hint="Dejalo vacío para una línea a presupuestar."
          />
          <ImageField id="line-photo" currentUrl={line?.photo} file={selectedFile} onFileChange={setSelectedFile} />
          <div className="space-y-1.5">
            <label htmlFor="line-description" className="block text-sm font-semibold text-ink">
              Descripción <span className="font-normal text-outline">(opcional)</span>
            </label>
            <textarea
              id="line-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2.5 text-sm text-ink focus:border-primary focus:ring-2 focus:ring-primary"
              rows={4}
            />
          </div>
          <label className="flex items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
              className="rounded border-outline"
            />
            Activa
          </label>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" leadingIcon="save" className="px-4 py-3" disabled={submitting}>
              {submitting ? "Guardando..." : "Guardar línea"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/lineas")}
              className="px-4 py-3"
              disabled={submitting}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
