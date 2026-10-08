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
