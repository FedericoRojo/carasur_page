"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ConfirmActionDialog } from "@/components/admin/ConfirmActionDialog";
import { GALLERY_ADMIN_CONFIG } from "@/components/admin/gallery-config";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  deleteAdminGalleryItem,
  fetchAdminGallery,
  reorderAdminGallery,
  setAdminGalleryItemActive,
} from "@/lib/admin/api-client";
import type { GalleryEntry, GalleryKind } from "@/types/gallery";

export function GalleryAdminList({ kind }: { kind: GalleryKind }) {
  const config = GALLERY_ADMIN_CONFIG[kind];
  const [items, setItems] = useState<GalleryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<GalleryEntry>();

  const refresh = useCallback(() => {
    fetchAdminGallery(kind)
      .then(setItems)
      .catch((error) => toast.error(error instanceof Error ? error.message : "No se pudo cargar la galería."))
      .finally(() => setLoading(false));
  }, [kind]);

  useEffect(refresh, [refresh]);

  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    try {
      await action();
      toast.success(success);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo completar la acción.");
    } finally {
      setBusy(false);
      refresh();
    }
  }

  function move(index: number, offset: -1 | 1) {
    const ids = items.map((item) => item.id);
    [ids[index], ids[index + offset]] = [ids[index + offset], ids[index]];
    void run(() => reorderAdminGallery(kind, ids), "Orden actualizado.");
  }

  const full = items.length >= config.limit;

  return (
    <div className="mx-auto max-w-6xl">
      <AdminPageHeader
        title={config.title}
        description={`${config.description} Se muestran en este orden.`}
        action={
          full ? (
            <Button leadingIcon="add" className="px-4 py-3" disabled title={`Máximo ${config.limit}`}>
              {config.newLabel}
            </Button>
          ) : (
            <Link href={`${config.basePath}/nueva`}>
              <Button leadingIcon="add" className="px-4 py-3">
                {config.newLabel}
              </Button>
            </Link>
          )
        }
      />
      {!loading && (
        <p className={`mb-4 text-sm ${full ? "font-semibold text-primary" : "text-on-surface-variant"}`}>
          {items.length} de {config.limit} cargados.
          {full && ` Llegaste al máximo: borrá ${kind === "obra" ? "una foto" : "un plano"} para agregar otro.`}
        </p>
      )}
      {loading ? (
        <Card className="p-6 text-sm text-on-surface-variant">Cargando...</Card>
      ) : (
        <Card>
          {items.map((item, index) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 border-b border-outline-variant/40 px-5 py-4 last:border-0 sm:flex-row sm:items-center"
            >
              <Image
                src={item.photo}
                alt=""
                width={128}
                height={96}
                className="h-24 w-full rounded-lg bg-surface-container object-cover sm:w-32"
                unoptimized
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-ink">
                    {item.title || `Sin título`}
                    {item.areaM2 !== null && <span className="font-normal text-outline"> · {item.areaM2} m²</span>}
                  </h3>
                  <span
                    className={`rounded px-2 py-1 text-xs font-bold ${item.active ? "bg-positive-surface text-positive-strong" : "bg-secondary-container text-secondary"}`}
                  >
                    {item.active ? "Visible" : "Oculto"}
                  </span>
                </div>
                {item.description && <p className="mt-1 line-clamp-2 text-sm text-on-surface-variant">{item.description}</p>}
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button
                  variant="outline"
                  leadingIcon="arrow_upward"
                  className="px-3 py-2"
                  disabled={busy || index === 0}
                  onClick={() => move(index, -1)}
                >
                  <span className="sr-only">Subir</span>
                </Button>
                <Button
                  variant="outline"
                  leadingIcon="arrow_downward"
                  className="px-3 py-2"
                  disabled={busy || index === items.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <span className="sr-only">Bajar</span>
                </Button>
                <Link href={`${config.basePath}/${item.id}`}>
                  <Button variant="outline" leadingIcon="edit" className="px-3 py-2">
                    Editar
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  leadingIcon={item.active ? "visibility_off" : "visibility"}
                  className="px-3 py-2"
                  disabled={busy}
                  onClick={() =>
                    run(() => setAdminGalleryItemActive(item.id, !item.active), item.active ? "Ocultado." : "Visible en la página.")
                  }
                >
                  {item.active ? "Ocultar" : "Mostrar"}
                </Button>
                <Button
                  variant="outline"
                  leadingIcon="delete"
                  className="px-3 py-2"
                  disabled={busy}
                  onClick={() => setItemToDelete(item)}
                >
                  Borrar
                </Button>
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="p-5 text-sm text-on-surface-variant">Todavía no hay nada cargado.</p>}
        </Card>
      )}
      <ConfirmActionDialog
        open={Boolean(itemToDelete)}
        onOpenChange={(open) => {
          if (!open) setItemToDelete(undefined);
        }}
        title={`¿Borrar ${config.itemLabel}?`}
        description="Se borra definitivamente junto con su imagen. Si solo querés sacarlo de la página, usá Ocultar."
        confirmLabel="Borrar"
        onConfirm={() => {
          if (itemToDelete) void run(() => deleteAdminGalleryItem(itemToDelete.id), "Borrado.");
          setItemToDelete(undefined);
        }}
      />
    </div>
  );
}
