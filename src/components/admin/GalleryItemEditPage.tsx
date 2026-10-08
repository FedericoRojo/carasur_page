"use client";

import { useEffect, useState } from "react";

import { GalleryItemForm } from "@/components/admin/GalleryItemForm";
import { fetchAdminGallery } from "@/lib/admin/api-client";
import type { GalleryEntry, GalleryKind } from "@/types/gallery";

export function GalleryItemEditPage({ kind, id }: { kind: GalleryKind; id: string }) {
  const [item, setItem] = useState<GalleryEntry>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    fetchAdminGallery(kind)
      .then((items) => {
        if (current) setItem(items.find((entry) => entry.id === id));
      })
      .catch((error) => console.error("Error cargando la galería:", error))
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [kind, id]);

  if (loading) return <main className="text-sm text-on-surface-variant">Cargando...</main>;
  if (!item) return <main className="text-sm text-on-surface-variant">No existe en la galería.</main>;
  return <GalleryItemForm kind={kind} item={item} />;
}
