/*
 * Galería de planos de la landing. Son imágenes estáticas de `public/planos`: para sumar o
 * cambiar un plano alcanza con dejar la imagen ahí y agregar (o editar) su entrada acá.
 */

import type { GalleryItem } from "@/types/gallery";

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
    area: 20,
    description: "Estar con cocina integrada, dormitorio y baño completo. Deck de acceso de 9 m².",
    image: "/planos/20m2.png",
  },
  {
    id: "dos-ambientes",
    title: "Dos ambientes",
    area: 30,
    description: "Dormitorio con placard, baño y estar-comedor-cocina abierto hacia el deck.",
    image: "/planos/30m2.png",
  },
  {
    id: "familiar",
    title: "Familiar",
    area: 40,
    description: "Dos dormitorios, hall de distribución, baño y un estar-comedor-cocina amplio.",
    image: "/planos/40m2.png",
  },
  {
    id: "familiar-2",
    title: "Familiar",
    area: 40,
    description: "Tres dormitorios, baño y estar-comedor-cocina con acceso al deck de 15 m².",
    image: "/planos/dos-habitaciones.png",
  },
  {
    id: "familiar-3",
    title: "Familiar",
    area: 40,
    description: "Tres dormitorios, baño y estar-comedor-cocina con acceso al deck de 15 m².",
    image: "/planos/60m2.png",
  },
  {
    id: "familiar-4",
    title: "Familiar",
    area: 60,
    description: "Tres dormitorios, baño y estar-comedor-cocina con acceso al deck de 15 m².",
    image: "/planos/60m2(2).png",
  },
  {
    id: "familiar-5",
    title: "Familiar",
    area: 70,
    description: "Tres dormitorios, baño y estar-comedor-cocina con acceso al deck de 15 m².",
    image: "/planos/image.png",
  },
];

export function getFloorPlanItems(): GalleryItem[] {
  return floorPlans.map((p) => ({
    id: p.id,
    imageUrl: p.image,
    alt: p.title,
    title: p.title,
    description: p.description,
    meta: `${p.area} m²`,
  }));
}

