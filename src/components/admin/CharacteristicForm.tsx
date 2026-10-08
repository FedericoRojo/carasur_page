"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AdminPageHeader } from "./AdminPageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { createAdminCharacteristic, updateAdminCharacteristic } from "@/lib/admin/api-client";
import type { Characteristic } from "@/lib/cotizador/types";

export function CharacteristicForm({
  characteristic,
  onSaved,
}: {
  characteristic?: Characteristic;
  onSaved?: (value: Characteristic) => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(characteristic?.title ?? "");
  const [description, setDescription] = useState(characteristic?.description ?? "");
  const [active, setActive] = useState(characteristic?.active ?? true);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return toast.error("El título es obligatorio.");
    if (!description.trim()) return toast.error("La descripción es obligatoria.");

    setSubmitting(true);
    try {
      const input = { title: title.trim(), description: description.trim(), active };
      const saved = characteristic
        ? await updateAdminCharacteristic(characteristic.id, input)
        : await createAdminCharacteristic(input);
      toast.success(characteristic ? "Característica actualizada." : "Característica creada.");
      if (onSaved) onSaved(saved);
      else router.back();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar la característica.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <AdminPageHeader
        title={characteristic ? `Editar ${characteristic.title}` : "Nueva característica"}
        description="Configurá una característica y las opciones que puede ofrecer."
      />
      <Card className="p-5 sm:p-6">
        <form onSubmit={submit} className="space-y-5">
          <TextField label="Título" value={title} onChange={(event) => setTitle(event.target.value)} />
          <div className="space-y-1.5">
            <label htmlFor="characteristic-description" className="block text-sm font-semibold text-ink">
              Descripción
            </label>
            <textarea
              id="characteristic-description"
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
              {submitting ? "Guardando..." : "Guardar característica"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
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
