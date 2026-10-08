import { and, asc, count, eq, max } from "drizzle-orm";

import type { CatalogDatabase } from "@/db/client";
import { galleryItems } from "@/db/schema";
import type { GalleryEntry, GalleryKind } from "@/types/gallery";

export type GalleryRow = typeof galleryItems.$inferSelect;

export class GalleryRepository {
  constructor(private readonly db: CatalogDatabase, private readonly options: { publicR2Url?: string } = {}) {}

  async list(kind: GalleryKind, activeOnly: boolean): Promise<GalleryRow[]> {
    const where = activeOnly ? and(eq(galleryItems.kind, kind), eq(galleryItems.active, true)) : eq(galleryItems.kind, kind);
    return this.db.select().from(galleryItems).where(where).orderBy(asc(galleryItems.sortOrder), asc(galleryItems.createdAt));
  }

  async find(id: string): Promise<GalleryRow | null> {
    return (await this.db.select().from(galleryItems).where(eq(galleryItems.id, id)).limit(1))[0] ?? null;
  }

  async countByKind(kind: GalleryKind): Promise<number> {
    const [row] = await this.db.select({ total: count() }).from(galleryItems).where(eq(galleryItems.kind, kind));
    return row?.total ?? 0;
  }

  async nextSortOrder(kind: GalleryKind): Promise<number> {
    const [row] = await this.db.select({ last: max(galleryItems.sortOrder) }).from(galleryItems).where(eq(galleryItems.kind, kind));
    return (row?.last ?? -1) + 1;
  }

  toEntry(row: GalleryRow): GalleryEntry {
    return {
      id: row.id,
      kind: row.kind,
      title: row.title,
      description: row.description,
      areaM2: row.areaM2,
      photo: this.publicPhoto(row.photoKey),
      sortOrder: row.sortOrder,
      active: row.active,
    };
  }

  /** Las keys de R2 se resuelven contra la URL pública; las rutas de `public/` (datos iniciales) quedan igual. */
  private publicPhoto(key: string): string {
    if (/^https?:\/\//.test(key) || key.startsWith("/")) return key;
    return `${this.options.publicR2Url?.replace(/\/$/, "") ?? ""}/${key}`;
  }
}
