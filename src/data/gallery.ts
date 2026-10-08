import "server-only";

import { getPublicGallery } from "@/services/gallery-service";
import type { GalleryItem } from "@/types/gallery";

/** Fotos de obras de la landing, desde D1 (solo activas, en el orden del admin). */
export async function getWorkPhotos(): Promise<GalleryItem[]> {
  return (await getPublicGallery("obra")).map((item) => ({
    id: item.id,
    imageUrl: item.photo,
    alt: item.title ?? "Obra de Cara Sur",
  }));
}

/** Planos de referencia de la landing, desde D1. */
export async function getFloorPlanItems(): Promise<GalleryItem[]> {
  return (await getPublicGallery("plano")).map((item) => ({
    id: item.id,
    imageUrl: item.photo,
    alt: item.title ?? "Plano",
    title: item.title,
    description: item.description,
    meta: item.areaM2 !== null ? `${item.areaM2.toLocaleString("es-AR")} m²` : null,
  }));
}
