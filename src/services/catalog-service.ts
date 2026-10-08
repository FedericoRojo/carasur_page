import "server-only";

import type { Catalog } from "@/lib/cotizador/types";
import { createCatalogDatabase } from "@/db/client";
import { getCloudflareBindings } from "@/db/env";
import { CatalogRepository } from "@/repositories/catalog-repository";

export async function getCatalogFromD1(activeOnly = true): Promise<Catalog | null> {
  const bindings = await getCloudflareBindings();
  if (!bindings) return null;
  const repository = new CatalogRepository(createCatalogDatabase(bindings.DB), {
    publicR2Url: bindings.PUBLIC_R2_URL,
  });
  return repository.getCatalog(activeOnly);
}
