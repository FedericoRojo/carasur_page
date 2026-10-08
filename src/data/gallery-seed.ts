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

/** Contenido inicial de las galerías (antes estaba fijo en el código). Desde el admin se reemplaza. */
export const gallerySeed: GallerySeedItem[] = [
  { id: "obra-casa", kind: "obra", title: "Obra terminada", description: null, areaM2: null, photoKey: "/casa.png" },
  {
    id: "plano-refugio",
    kind: "plano",
    title: "Refugio",
    areaM2: 20,
    description: "Estar con cocina integrada, dormitorio y baño completo. Deck de acceso de 9 m².",
    photoKey: "/planos/20m2.png",
  },
  {
    id: "plano-dos-ambientes",
    kind: "plano",
    title: "Dos ambientes",
    areaM2: 30,
    description: "Dormitorio con placard, baño y estar-comedor-cocina abierto hacia el deck.",
    photoKey: "/planos/30m2.png",
  },
  {
    id: "plano-familiar",
    kind: "plano",
    title: "Familiar",
    areaM2: 40,
    description: "Dos dormitorios, hall de distribución, baño y un estar-comedor-cocina amplio.",
    photoKey: "/planos/40m2.png",
  },
  {
    id: "plano-familiar-2",
    kind: "plano",
    title: "Familiar",
    areaM2: 40,
    description: "Tres dormitorios, baño y estar-comedor-cocina con acceso al deck de 15 m².",
    photoKey: "/planos/dos-habitaciones.png",
  },
  {
    id: "plano-familiar-3",
    kind: "plano",
    title: "Familiar",
    areaM2: 40,
    description: "Tres dormitorios, baño y estar-comedor-cocina con acceso al deck de 15 m².",
    photoKey: "/planos/60m2.png",
  },
  {
    id: "plano-familiar-4",
    kind: "plano",
    title: "Familiar",
    areaM2: 60,
    description: "Tres dormitorios, baño y estar-comedor-cocina con acceso al deck de 15 m².",
    photoKey: "/planos/60m2(2).png",
  },
  {
    id: "plano-familiar-5",
    kind: "plano",
    title: "Familiar",
    areaM2: 70,
    description: "Tres dormitorios, baño y estar-comedor-cocina con acceso al deck de 15 m².",
    photoKey: "/planos/image.png",
  },
];
