import { GALLERY_LIMITS } from "@/lib/gallery/limits";
import type { GalleryKind } from "@/types/gallery";

export const GALLERY_ADMIN_CONFIG: Record<
  GalleryKind,
  { basePath: string; title: string; description: string; newLabel: string; itemLabel: string; limit: number }
> = {
  obra: {
    basePath: "/admin/obras",
    title: "Galería de obras",
    description: "Fotos de obras terminadas que se muestran en la página principal.",
    newLabel: "Nueva foto",
    itemLabel: "foto",
    limit: GALLERY_LIMITS.obra,
  },
  plano: {
    basePath: "/admin/planos",
    title: "Planos de referencia",
    description: "Planos con su superficie y descripción que se muestran en la página principal.",
    newLabel: "Nuevo plano",
    itemLabel: "plano",
    limit: GALLERY_LIMITS.plano,
  },
};
