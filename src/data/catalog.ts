import "server-only";

import type { Catalog } from "@/lib/cotizador/types";
import { getCatalogFromD1 } from "@/services/catalog-service";

/**
 * Único punto de acceso a los datos del cotizador: D1 es la única fuente de verdad.
 * No hay fallback al seed — si la base no responde o no está inicializada, falla en voz alta
 * en lugar de mostrar precios viejos. Las páginas que la usan deben ser dinámicas
 * (`export const dynamic = "force-dynamic"`) para no consultar D1 durante `next build`.
 */
export async function getCotizadorCatalog(): Promise<Catalog> {
  const catalog = await getCatalogFromD1(true);
  if (!catalog) throw new Error("La base D1 no está disponible: no se puede cargar el catálogo.");
  return catalog;
}
