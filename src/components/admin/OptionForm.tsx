"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ImageField } from "./ImageField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { createAdminOption, updateAdminOption, uploadAdminImage } from "@/lib/admin/api-client";
import type { Option } from "@/lib/cotizador/types";

export function OptionForm({
  characteristicId,
  option,
  onSaved,
}: {
  characteristicId: string;
  option?: Option;
  onSaved: (value: Option) => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(option?.title ?? "");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [description, setDescription] = useState(option?.description ?? "");
  const [active, setActive] = useState(option?.active ?? true);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return toast.error("El título es obligatorio.");
    if (!description.trim()) return toast.error("La descripción es obligatoria.");

    setSubmitting(true);
    try {
      // undefined = conservar la imagen actual, null = quitarla, string = key recién subida.
      const photoKey = photoFile ? (await uploadAdminImage(photoFile)).key : photoRemoved ? null : undefined;
      const input = { title: title.trim(), photoKey, description: description.trim(), active };
      const saved = option
        ? await updateAdminOption(option.id, { characteristicId: option.characteristicId, ...input })
        : await createAdminOption({ characteristicId, ...input });
      toast.success(option ? "Opción actualizada." : "Opción creada.");
      onSaved(saved);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar la opción.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="mt-4 border-primary/40 bg-surface-container-low p-4">
      <form onSubmit={submit} className="space-y-4">
        <TextField label="Título" value={title} onChange={(event) => setTitle(event.target.value)} />
        <ImageField
          id="option-photo"
          label="Foto (opcional)"
          currentUrl={option?.photo}
          file={photoFile}
          removed={photoRemoved}
          onFileChange={setPhotoFile}
          onRemovedChange={setPhotoRemoved}
        />
        <div className="space-y-1.5">
          <label htmlFor="option-description" className="block text-sm font-semibold text-ink">
            Descripción
          </label>
          <textarea
            id="option-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2.5 text-sm text-ink focus:border-primary focus:ring-2 focus:ring-primary"
            rows={3}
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
            {submitting ? "Guardando..." : "Guardar opción"}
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
  );
}
