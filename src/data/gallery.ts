import "server-only";

export interface GalleryImage {
  id: string;
  imageUrl: string;
  alt: string;
}

/**
 * Único punto de acceso a las imágenes de la galería.
 * Hoy devuelve imágenes mockeadas; al conectar la base de datos,
 * solo cambia la implementación de esta función.
 */
export async function getGalleryImages(limit = 6): Promise<GalleryImage[]> {
  const images: GalleryImage[] = [
    {
      id: "gallery-1",
      imageUrl: "/casa.png",
      alt: "Obra terminada - Carasur",
    },
    {
      id: "gallery-2",
      imageUrl: "/planos/refugio-21m2.svg",
      alt: "Refugio 21 m²",
    },
    {
      id: "gallery-3",
      imageUrl: "/planos/dos-ambientes-36m2.svg",
      alt: "Dos ambientes 36 m²",
    },
    {
      id: "gallery-4",
      imageUrl: "/planos/familiar-54m2.svg",
      alt: "Familiar 54 m²",
    },
    {
      id: "gallery-5",
      imageUrl: "/casa.png",
      alt: "Detalle de obra - Carasur",
    },
    {
      id: "gallery-6",
      imageUrl: "/logo.png",
      alt: "Obra de Carasur",
    },
    {
      id: "gallery-6",
      imageUrl: "/logo.png",
      alt: "Obra de Carasur",
    },
    {
        id: "familiar-5",
        imageUrl: "/planos/image.png",
        alt: "Familiar 70 m²",
    },
  ];

  return images.slice(0, limit);
}