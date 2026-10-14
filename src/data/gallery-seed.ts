// Sin alias `@/`: lo importa también scripts/generate-seed-sql.mjs (Node).

export interface GallerySeedItem {
  id: string;
  kind: "obra" | "plano";
  title: string | null;
  description: string | null;
  areaM2: number | null;
  /** Ruta de `public/`: los datos iniciales no viven en R2. */
  photoKey: string;
}

/** Las galerías arrancan vacías: las obras y los planos se cargan desde el admin. */
export const gallerySeed: GallerySeedItem[] = [];
