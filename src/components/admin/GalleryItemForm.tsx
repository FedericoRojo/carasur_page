"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { AdminPageHeader } from "./AdminPageHeader";
import { GALLERY_ADMIN_CONFIG } from "./gallery-config";
import { ImageField } from "./ImageField";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/TextField";
import { createAdminGalleryItem, updateAdminGalleryItem, uploadAdminImage } from "@/lib/admin/api-client";
import { GALLERY_DESCRIPTION_MAX, GALLERY_TITLE_MAX } from "@/lib/gallery/limits";
import type { GalleryEntry, GalleryKind } from "@/types/gallery";

export function GalleryItemForm({ kind, item }: { kind: GalleryKind; item?: GalleryEntry }) {
  const router = useRouter();
  const config = GALLERY_ADMIN_CONFIG[kind];
  const isPlan = kind === "plano";
  const [title, setTitle] = useState(item?.title ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [area, setArea] = useState(item?.areaM2 != null ? String(item.areaM2) : "");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [active, setActive] = useState(item?.active ?? true);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsedArea = area.trim() ? Number(area) : null;
    if (!item && !photoFile) return toast.error("Elegí una imagen.");
    if (isPlan && !title.trim()) return toast.error("El título es obligatorio.");
    if (isPlan && (parsedArea === null || !Number.isFinite(parsedArea) || parsedArea <= 0)) {
      return toast.error("Ingresá la superficie en m².");
    }

    setSubmitting(true);
    try {
      const photoKey = photoFile ? (await uploadAdminImage(photoFile)).key : undefined;
      const input = {
        title: title.trim() || null,
        description: description.trim() || null,
        areaM2: isPlan ? parsedArea : null,
        photoKey,
        active,
      };
      if (item) await updateAdminGalleryItem(item.id, input);
      else await createAdminGalleryItem(kind, input);
      toast.success(item ? "Cambios guardados." : "Agregado a la galería.");
      router.push(config.basePath);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <AdminPageHeader
        title={item ? `Editar ${config.itemLabel}` : config.newLabel}
        description={config.description}
      />
      <Card className="p-5 sm:p-6">
        <form onSubmit={submit} className="space-y-5">
          <ImageField id={`${kind}-photo`} currentUrl={item?.photo} file={photoFile} onFileChange={setPhotoFile} />
          <TextField
            label={isPlan ? "Título" : "Descripción breve (opcional, para accesibilidad)"}
            value={title}
            maxLength={GALLERY_TITLE_MAX}
            onChange={(event) => setTitle(event.target.value)}
          />
          {isPlan && (
            <>
              <TextField
                label="Superficie (m²)"
                type="number"
                min="1"
                step="any"
                value={area}
                onChange={(event) => setArea(event.target.value)}
              />
              <div className="space-y-1.5">
                <label htmlFor="plano-description" className="block text-sm font-semibold text-ink">
                  Descripción <span className="font-normal text-outline">(opcional)</span>
                </label>
                <textarea
                  id="plano-description"
                  value={description}
                  maxLength={GALLERY_DESCRIPTION_MAX}
                  onChange={(event) => setDescription(event.target.value)}
                  className="w-full rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2.5 text-sm text-ink focus:border-primary focus:ring-2 focus:ring-primary"
                  rows={4}
                />
              </div>
            </>
          )}
          <label className="flex items-center gap-3 text-sm font-semibold text-ink">
            <input
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
              className="rounded border-outline"
            />
            Visible en la página
          </label>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" leadingIcon="save" className="px-4 py-3" disabled={submitting}>
              {submitting ? "Guardando..." : "Guardar"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()} className="px-4 py-3" disabled={submitting}>
              Cancelar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
