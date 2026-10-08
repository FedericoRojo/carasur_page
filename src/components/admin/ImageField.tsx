"use client";

import { useEffect, useMemo } from "react";
import Image from "next/image";
import { toast } from "sonner";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Selector de imagen para los formularios admin. No sube nada: el formulario padre llama a
 * `uploadAdminImage` al guardar y envía solo el `photoKey` resultante.
 */
export function ImageField({
  id,
  label = "Imagen",
  currentUrl,
  file,
  removed = false,
  onFileChange,
  onRemovedChange,
  hint,
}: {
  id: string;
  label?: string;
  /** URL pública de la imagen guardada, si existe. */
  currentUrl?: string;
  file: File | null;
  removed?: boolean;
  onFileChange: (file: File | null) => void;
  /** Si se pasa, se muestra el botón para quitar la imagen guardada. */
  onRemovedChange?: (removed: boolean) => void;
  hint?: string;
}) {
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const shownUrl = previewUrl ?? (removed ? undefined : currentUrl);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!ACCEPTED_TYPES.includes(selected.type)) {
      toast.error("La imagen debe ser JPG, PNG o WebP.");
      event.target.value = "";
      return;
    }
    onFileChange(selected);
    onRemovedChange?.(false);
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={id}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        onChange={handleChange}
        className="block w-full cursor-pointer rounded-lg border border-outline-variant/60 bg-surface-container-lowest px-3 py-2 text-sm text-on-surface-variant file:mr-4 file:rounded file:border-0 file:bg-primary-container file:px-3 file:py-2 file:text-sm file:font-semibold file:text-on-primary-container hover:file:bg-primary-container"
      />
      <p className="text-xs text-on-surface-variant">
        {file?.name ??
          hint ??
          (currentUrl
            ? "Conservá la imagen actual o seleccioná una nueva."
            : "JPG, PNG o WebP. Se optimiza automáticamente al guardar.")}
      </p>
      {shownUrl && (
        <Image
          src={shownUrl}
          alt="Vista previa"
          width={240}
          height={140}
          className="h-32 w-full rounded-lg object-cover sm:w-60"
          unoptimized
        />
      )}
      {onRemovedChange && (file || (currentUrl && !removed)) && (
        <button
          type="button"
          onClick={() => {
            onFileChange(null);
            onRemovedChange(true);
          }}
          className="text-xs font-semibold text-primary underline"
        >
          Quitar imagen
        </button>
      )}
    </div>
  );
}
