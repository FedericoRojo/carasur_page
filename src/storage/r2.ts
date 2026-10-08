import type { CloudflareBindings } from "@/db/env";

export function requireBucket(bindings: CloudflareBindings): R2Bucket {
  if (!bindings.BUCKET) throw new Error("El almacenamiento R2 no está disponible.");
  return bindings.BUCKET;
}

export function publicUrlFor(bindings: Pick<CloudflareBindings, "PUBLIC_R2_URL">, key: string): string {
  const base = bindings.PUBLIC_R2_URL?.replace(/\/$/, "");
  return base ? `${base}/${key}` : key;
}

export async function putImage(bucket: R2Bucket, key: string, file: File): Promise<void> {
  await bucket.put(key, file.stream(), {
    httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" },
  });
}

export async function objectExists(bucket: R2Bucket, key: string): Promise<boolean> {
  return (await bucket.head(key)) !== null;
}

/** Borrado best-effort: un fallo acá nunca debe romper la operación principal. */
export async function deleteQuietly(bucket: R2Bucket | undefined, key: string | null | undefined): Promise<void> {
  if (!bucket || !key) return;
  try {
    await bucket.delete(key);
  } catch {
    // El objeto queda huérfano; no hay nada más que hacer en el request.
  }
}
