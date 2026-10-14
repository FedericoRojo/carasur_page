import { env } from "cloudflare:workers";

import { seedCatalogDatabase } from "@/db/seed";

/** Vacía todas las tablas (respetando las FK) y vuelve a cargar el seed. */
export async function resetCatalog(): Promise<void> {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM line_features"),
    env.DB.prepare("DELETE FROM line_extras"),
    env.DB.prepare("DELETE FROM cotizador_settings"),
    env.DB.prepare("DELETE FROM feature_options"),
    env.DB.prepare("DELETE FROM characteristics"),
    env.DB.prepare("DELETE FROM lines"),
    env.DB.prepare("DELETE FROM extras"),
    env.DB.prepare("DELETE FROM gallery_items"),
  ]);
  await seedCatalogDatabase();
}

export async function emptyBucket(): Promise<void> {
  const listed = await env.BUCKET!.list();
  await Promise.all(listed.objects.map((object) => env.BUCKET!.delete(object.key)));
}

/**
 * Ítems de galería para los tests: el seed real las deja vacías. Las rutas de `public/` imitan
 * datos viejos que no viven en R2 (no hace falta que los archivos existan).
 */
export async function seedGalleryFixtures(): Promise<void> {
  const items = [
    ["obra-casa", "obra", "Obra terminada", null, "/obra.png"],
    ["plano-refugio", "plano", "Refugio", 20, "/planos/refugio.png"],
    ["plano-dos-ambientes", "plano", "Dos ambientes", 30, "/planos/dos-ambientes.png"],
    ["plano-familiar", "plano", "Familiar", 40, "/planos/familiar.png"],
  ] as const;
  await env.DB.batch(
    items.map(([id, kind, title, areaM2, photoKey], index) =>
      env.DB.prepare(
        "INSERT INTO gallery_items (id, kind, title, area_m2, photo_key, sort_order, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 1, 'x', 'x')",
      ).bind(id, kind, title, areaM2, photoKey, index),
    ),
  );
}
