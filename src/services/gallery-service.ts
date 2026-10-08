import "server-only";

import { eq } from "drizzle-orm";

import { createCatalogDatabase, type CatalogDatabase } from "@/db/client";
import { getCloudflareBindings, type CloudflareBindings } from "@/db/env";
import { galleryItems } from "@/db/schema";
import { GALLERY_DESCRIPTION_MAX, GALLERY_LIMITS, GALLERY_TITLE_MAX } from "@/lib/gallery/limits";
import { GalleryRepository } from "@/repositories/gallery-repository";
import { CatalogError } from "@/services/catalog-errors";
import { withPhotoChange, type PhotoKeyInput } from "@/services/media-service";
import { deleteQuietly } from "@/storage/r2";
import { isPhotoKey } from "@/storage/uploads";
import type { GalleryEntry, GalleryKind } from "@/types/gallery";

interface Context {
  bindings: CloudflareBindings;
  db: CatalogDatabase;
  repo: GalleryRepository;
}

async function getContext(): Promise<Context> {
  const bindings = await getCloudflareBindings();
  if (!bindings) throw new Error("La base D1 no está disponible.");
  const db = createCatalogDatabase(bindings.DB);
  return { bindings, db, repo: new GalleryRepository(db, { publicR2Url: bindings.PUBLIC_R2_URL }) };
}

const KIND_LABEL: Record<GalleryKind, string> = { obra: "fotos de obras", plano: "planos" };

export function parseGalleryKind(value: unknown): GalleryKind {
  if (value !== "obra" && value !== "plano") throw new CatalogError(400, "El tipo de galería debe ser obra o plano.");
  return value;
}

/** Galería pública: solo ítems activos, en el orden definido en el admin. */
export async function getPublicGallery(kind: GalleryKind): Promise<GalleryEntry[]> {
  const { repo } = await getContext();
  return (await repo.list(kind, true)).map((row) => repo.toEntry(row));
}

export async function getAdminGallery(kind: GalleryKind): Promise<GalleryEntry[]> {
  const { repo } = await getContext();
  return (await repo.list(kind, false)).map((row) => repo.toEntry(row));
}

export interface GalleryItemInput {
  title?: string | null;
  description?: string | null;
  areaM2?: number | null;
  /** Ver `PhotoKeyInput`. En una galería la imagen es obligatoria: `null` no es válido. */
  photoKey?: PhotoKeyInput;
  active: boolean;
}

function optionalText(value: unknown, field: string, maxLength: number): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") throw new CatalogError(400, `${field} debe ser texto.`);
  const trimmed = value.trim();
  if (trimmed.length > maxLength) throw new CatalogError(400, `${field} admite hasta ${maxLength} caracteres.`);
  return trimmed || null;
}

function validateItem(kind: GalleryKind, input: GalleryItemInput) {
  if (typeof input.active !== "boolean") throw new CatalogError(400, "El estado active debe ser booleano.");
  const title = optionalText(input.title, "El título", GALLERY_TITLE_MAX);
  const description = optionalText(input.description, "La descripción", GALLERY_DESCRIPTION_MAX);

  let areaM2: number | null = null;
  if (input.areaM2 !== undefined && input.areaM2 !== null) {
    if (typeof input.areaM2 !== "number" || !Number.isFinite(input.areaM2) || input.areaM2 <= 0 || input.areaM2 > 10_000) {
      throw new CatalogError(400, "La superficie debe ser un número mayor a cero.");
    }
    areaM2 = input.areaM2;
  }
  if (kind === "plano") {
    if (!title) throw new CatalogError(400, "El título del plano es obligatorio.");
    if (areaM2 === null) throw new CatalogError(400, "La superficie del plano es obligatoria.");
  }
  if (input.photoKey === null) throw new CatalogError(400, "La imagen es obligatoria.");
  return { title, description, areaM2, active: input.active };
}

export async function createGalleryItem(kind: GalleryKind, input: GalleryItemInput): Promise<GalleryEntry> {
  const { bindings, db, repo } = await getContext();
  const values = validateItem(kind, input);
  if (input.photoKey === undefined) throw new CatalogError(400, "La imagen es obligatoria.");
  if ((await repo.countByKind(kind)) >= GALLERY_LIMITS[kind]) {
    throw new CatalogError(
      409,
      `Llegaste al máximo de ${GALLERY_LIMITS[kind]} ${KIND_LABEL[kind]}. Borrá alguno para cargar otro.`,
    );
  }

  const id = `${kind}-${crypto.randomUUID()}`;
  const sortOrder = await repo.nextSortOrder(kind);
  const ts = new Date().toISOString();
  await withPhotoChange(bindings, input.photoKey, null, (photoKey) =>
    db.insert(galleryItems).values({ id, kind, ...values, photoKey: photoKey!, sortOrder, createdAt: ts, updatedAt: ts }),
  );
  return repo.toEntry((await repo.find(id))!);
}

export async function updateGalleryItem(id: string, input: GalleryItemInput): Promise<GalleryEntry> {
  const { bindings, db, repo } = await getContext();
  const existing = await repo.find(id);
  if (!existing) throw new CatalogError(404, "El ítem de la galería no existe.");
  const values = validateItem(existing.kind, input);
  await withPhotoChange(bindings, input.photoKey, existing.photoKey, (photoKey) =>
    db.update(galleryItems).set({ ...values, photoKey: photoKey!, updatedAt: new Date().toISOString() }).where(eq(galleryItems.id, id)),
  );
  return repo.toEntry((await repo.find(id))!);
}

export async function setGalleryItemActive(id: string, active: boolean): Promise<GalleryEntry> {
  const { db, repo } = await getContext();
  if (!(await repo.find(id))) throw new CatalogError(404, "El ítem de la galería no existe.");
  await db.update(galleryItems).set({ active, updatedAt: new Date().toISOString() }).where(eq(galleryItems.id, id));
  return repo.toEntry((await repo.find(id))!);
}

/** Borra el ítem y su imagen de R2 (las imágenes de `public/` de los datos iniciales no se tocan). */
export async function deleteGalleryItem(id: string): Promise<void> {
  const { bindings, db, repo } = await getContext();
  const existing = await repo.find(id);
  if (!existing) throw new CatalogError(404, "El ítem de la galería no existe.");
  await db.delete(galleryItems).where(eq(galleryItems.id, id));
  if (isPhotoKey(existing.photoKey)) await deleteQuietly(bindings.BUCKET, existing.photoKey);
}

/** Reordena una galería completa: `ids` tiene que traer exactamente todos sus ítems, en el orden nuevo. */
export async function reorderGallery(kind: GalleryKind, ids: unknown): Promise<GalleryEntry[]> {
  const { bindings, repo } = await getContext();
  if (!Array.isArray(ids) || !ids.every((id) => typeof id === "string")) {
    throw new CatalogError(400, "El orden debe ser una lista de ids.");
  }
  const current = await repo.list(kind, false);
  const currentIds = new Set(current.map((row) => row.id));
  if (new Set(ids).size !== ids.length || ids.length !== currentIds.size || !ids.every((id) => currentIds.has(id))) {
    throw new CatalogError(400, "El orden tiene que incluir todos los ítems de la galería, sin repetir.");
  }

  const ts = new Date().toISOString();
  await bindings.DB.batch(
    ids.map((id, index) =>
      bindings.DB.prepare("UPDATE gallery_items SET sort_order = ?, updated_at = ? WHERE id = ?").bind(index, ts, id),
    ),
  );
  return (await repo.list(kind, false)).map((row) => repo.toEntry(row));
}
