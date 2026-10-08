export interface GalleryItem {
  id: string;
  imageUrl: string;
  alt: string;
  title?: string | null;
  description?: string | null;
  /** Metadato extra (ej. "36 m²") para mostrar junto al título */
  meta?: string | null;
}

export type GalleryKind = "obra" | "plano";

/** Ítem de galería tal como lo administra el panel (incluye los inactivos). */
export interface GalleryEntry {
  id: string;
  kind: GalleryKind;
  title: string | null;
  description: string | null;
  areaM2: number | null;
  /** URL pública de la imagen. */
  photo: string;
  sortOrder: number;
  active: boolean;
}
