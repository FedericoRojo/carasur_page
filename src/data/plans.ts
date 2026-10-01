/*
 * Galería de planos de la landing. Son imágenes estáticas de `public/planos`: para sumar o
 * cambiar un plano alcanza con dejar la imagen ahí y agregar (o editar) su entrada acá.
 */

export interface FloorPlan {
  id: string;
  title: string;
  /** Superficie cubierta en m². */
  area: number;
  description: string;
  image: string;
}

export const floorPlans: FloorPlan[] = [
  {
    id: "refugio",
    title: "Refugio",
    area: 21,
    description: "Estar con cocina integrada, dormitorio y baño completo. Deck de acceso de 9 m².",
    image: "/planos/refugio-21m2.svg",
  },
  {
    id: "dos-ambientes",
    title: "Dos ambientes",
    area: 36,
    description: "Dormitorio con placard, baño y estar-comedor-cocina abierto hacia el deck.",
    image: "/planos/dos-ambientes-36m2.svg",
  },
  {
    id: "familiar",
    title: "Familiar",
    area: 54,
    description: "Dos dormitorios, hall de distribución, baño y un estar-comedor-cocina amplio.",
    image: "/planos/familiar-54m2.svg",
  },
];
