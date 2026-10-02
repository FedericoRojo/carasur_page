export interface GalleryItem {
  id: string;
  imageUrl: string;
  alt: string;
  title?: string | null;
  description?: string | null;
  /** Metadato extra (ej. "36 m²") para mostrar junto al título */
  meta?: string | null;
}
