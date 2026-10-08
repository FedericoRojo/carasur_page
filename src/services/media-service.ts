import "server-only";

import type { CloudflareBindings } from "@/db/env";
import { deleteQuietly, objectExists, publicUrlFor, putImage, requireBucket } from "@/storage/r2";
import { createPhotoKey, isPhotoKey, validateImageFile } from "@/storage/uploads";
import { CatalogError } from "@/services/catalog-errors";

export async function uploadImage(
  bindings: CloudflareBindings,
  file: File,
): Promise<{ key: string; url: string }> {
  const bucket = requireBucket(bindings);
  const extension = validateImageFile(file);
  const key = createPhotoKey(extension);
  await putImage(bucket, key, file);
  // Oportunista: no hay cron, así que cada subida aprovecha para limpiar imágenes abandonadas.
  await sweepOrphanedImages(bindings).catch(() => undefined);
  return { key, url: publicUrlFor(bindings, key) };
}

/** Margen para no borrar una imagen recién subida cuyo formulario todavía está abierto. */
export const ORPHAN_GRACE_MS = 24 * 60 * 60 * 1000;

/**
 * Borra de R2 las imágenes `catalog/*` que ninguna fila de D1 referencia y que tienen más de
 * `ORPHAN_GRACE_MS` de antigüedad (subidas que nunca se guardaron en un formulario).
 * Devuelve la cantidad de objetos borrados.
 */
export async function sweepOrphanedImages(
  bindings: CloudflareBindings,
  { now = Date.now() }: { now?: number } = {},
): Promise<number> {
  const bucket = requireBucket(bindings);

  const stale: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await bucket.list({ prefix: "catalog/", cursor });
    for (const object of page.objects) {
      if (isPhotoKey(object.key) && now - object.uploaded.getTime() > ORPHAN_GRACE_MS) stale.push(object.key);
    }
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  if (stale.length === 0) return 0;

  const { results } = await bindings.DB.prepare(
    "SELECT photo_key FROM lines UNION SELECT photo_key FROM feature_options UNION SELECT photo_key FROM extras UNION SELECT photo_key FROM gallery_items",
  ).all<{ photo_key: string | null }>();
  const referenced = new Set(results.map((row) => row.photo_key));

  const orphans = stale.filter((key) => !referenced.has(key));
  for (let start = 0; start < orphans.length; start += 1000) {
    await bucket.delete(orphans.slice(start, start + 1000));
  }
  return orphans.length;
}

/**
 * Semántica de `photoKey` en los inputs admin:
 * - `undefined`: conservar la imagen actual (en create equivale a `null`).
 * - `null`: quitar la imagen.
 * - `string`: key devuelta por `/api/admin/uploads` (o la key ya guardada, sin cambios).
 */
export type PhotoKeyInput = string | null | undefined;

/**
 * Resuelve el `photoKey` pedido, ejecuta `write` con el valor final y limpia R2:
 * si `write` falla borra la imagen recién subida; si sale bien borra la anterior.
 */
export async function withPhotoChange<T>(
  bindings: CloudflareBindings,
  requested: PhotoKeyInput,
  current: string | null,
  write: (photoKey: string | null) => Promise<T>,
): Promise<T> {
  const next = requested === undefined ? current : requested;
  const changed = next !== current;

  if (changed && next !== null) {
    if (!isPhotoKey(next)) throw new CatalogError(400, "La imagen no es válida: subila primero con /api/admin/uploads.");
    if (!(await objectExists(requireBucket(bindings), next))) {
      throw new CatalogError(400, "La imagen indicada no existe en el almacenamiento.");
    }
  }

  let result: T;
  try {
    result = await write(next);
  } catch (error) {
    if (changed && next !== null) await deleteQuietly(bindings.BUCKET, next);
    throw error;
  }

  if (changed && current !== null && isPhotoKey(current)) await deleteQuietly(bindings.BUCKET, current);
  return result;
}
