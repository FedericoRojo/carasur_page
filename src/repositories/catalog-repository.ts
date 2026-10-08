import { and, eq, inArray, ne } from "drizzle-orm";

import type { Catalog, Characteristic, Extra, Line, LineCharacteristic, LineExtra, Option } from "@/lib/cotizador/types";
import type { CatalogDatabase } from "@/db/client";
import { characteristics, cotizadorSettings, extras, featureOptions, lineExtras, lineFeatures, lines } from "@/db/schema";

interface CatalogRepositoryOptions {
  publicR2Url?: string;
}

export class CatalogRepository {
  constructor(private readonly db: CatalogDatabase, private readonly options: CatalogRepositoryOptions = {}) {}

  async getCatalog(activeOnly = false): Promise<Catalog> {
    const [lineRows, characteristicRows, optionRows, lineFeatureRows, extraRows, lineExtraRows, settingsRows] =
      await Promise.all([
        this.db.select().from(lines).where(activeOnly ? eq(lines.active, true) : undefined),
        this.db.select().from(characteristics).where(activeOnly ? eq(characteristics.active, true) : undefined),
        this.db.select().from(featureOptions).where(activeOnly ? eq(featureOptions.active, true) : undefined),
        this.db.select().from(lineFeatures),
        this.db.select().from(extras).where(activeOnly ? eq(extras.active, true) : undefined),
        this.db.select().from(lineExtras),
        this.db.select().from(cotizadorSettings).where(eq(cotizadorSettings.id, "default")),
      ]);

    const activeLineIds = new Set(lineRows.map((row) => row.id));
    const activeCharacteristicIds = new Set(characteristicRows.map((row) => row.id));
    const activeOptionIds = new Set(optionRows.map((row) => row.id));
    const activeExtraIds = new Set(extraRows.map((row) => row.id));
    const settings = settingsRows[0];
    if (!settings) throw new Error("No existe la configuración del cotizador.");

    return {
      lines: lineRows.map((row) => this.toLine(row)),
      characteristics: characteristicRows.map((row) => this.toCharacteristic(row)),
      options: optionRows.map((row) => this.toOption(row)),
      lineCharacteristics: lineFeatureRows
        .filter((row) =>
          activeLineIds.has(row.lineId) &&
          activeCharacteristicIds.has(row.characteristicId) &&
          activeOptionIds.has(row.includedOptionId),
        )
        .map((row) => this.toLineCharacteristic(row)),
      lineExtras: lineExtraRows
        .filter((row) => activeLineIds.has(row.lineId) && activeExtraIds.has(row.extraId))
        .map((row) => this.toLineExtra(row)),
      extras: extraRows.map((row) => this.toExtra(row)),
      surfaceConfig: {
        id: settings.id,
        minValue: settings.minValue,
        increment: settings.increment,
      },
      defaultLineId: settings.defaultLineId,
    };
  }

  async lineExists(id: string): Promise<boolean> {
    return (await this.db.select({ id: lines.id }).from(lines).where(eq(lines.id, id)).limit(1)).length > 0;
  }

  async characteristicExists(id: string): Promise<boolean> {
    return (await this.db.select({ id: characteristics.id }).from(characteristics).where(eq(characteristics.id, id)).limit(1)).length > 0;
  }

  async optionBelongsToCharacteristic(optionId: string, characteristicId: string): Promise<boolean> {
    return (
      (await this.db
        .select({ id: featureOptions.id })
        .from(featureOptions)
        .where(and(eq(featureOptions.id, optionId), eq(featureOptions.characteristicId, characteristicId)))
        .limit(1)).length > 0
    );
  }

  async extrasExist(ids: string[]): Promise<boolean> {
    if (ids.length === 0) return true;
    const rows = await this.db.select({ id: extras.id }).from(extras).where(inArray(extras.id, ids));
    return rows.length === ids.length;
  }

  async findLineRow(id: string) {
    return (await this.db.select().from(lines).where(eq(lines.id, id)).limit(1))[0] ?? null;
  }

  async findCharacteristicRow(id: string) {
    return (await this.db.select().from(characteristics).where(eq(characteristics.id, id)).limit(1))[0] ?? null;
  }

  async findOptionRow(id: string) {
    return (await this.db.select().from(featureOptions).where(eq(featureOptions.id, id)).limit(1))[0] ?? null;
  }

  async findExtraRow(id: string) {
    return (await this.db.select().from(extras).where(eq(extras.id, id)).limit(1))[0] ?? null;
  }

  async findOptionRows(ids: string[]) {
    if (ids.length === 0) return [];
    return this.db.select().from(featureOptions).where(inArray(featureOptions.id, ids));
  }

  async slugTaken(slug: string, excludeId?: string): Promise<boolean> {
    const where = excludeId ? and(eq(lines.slug, slug), ne(lines.id, excludeId)) : eq(lines.slug, slug);
    return (await this.db.select({ id: lines.id }).from(lines).where(where).limit(1)).length > 0;
  }

  async optionTitleTaken(characteristicId: string, title: string, excludeId?: string): Promise<boolean> {
    const base = and(eq(featureOptions.characteristicId, characteristicId), eq(featureOptions.title, title));
    const where = excludeId ? and(base, ne(featureOptions.id, excludeId)) : base;
    return (await this.db.select({ id: featureOptions.id }).from(featureOptions).where(where).limit(1)).length > 0;
  }

  async getDefaultLineId(): Promise<string | null> {
    const row = (await this.db.select().from(cotizadorSettings).where(eq(cotizadorSettings.id, "default")).limit(1))[0];
    return row?.defaultLineId ?? null;
  }

  async getSettingsRow() {
    return (await this.db.select().from(cotizadorSettings).where(eq(cotizadorSettings.id, "default")).limit(1))[0] ?? null;
  }

  toLine(row: typeof lines.$inferSelect): Line {
    return {
      id: row.id,
      name: row.name,
      slug: row.slug,
      pricePerDimension: row.pricePerM2,
      photo: this.publicPhoto(row.photoKey),
      description: row.description,
      active: row.active,
    };
  }

  toCharacteristic(row: typeof characteristics.$inferSelect): Characteristic {
    return { id: row.id, title: row.title, description: row.description, active: row.active };
  }

  toOption(row: typeof featureOptions.$inferSelect): Option {
    return {
      id: row.id,
      characteristicId: row.characteristicId,
      title: row.title,
      photo: row.photoKey ? this.publicPhoto(row.photoKey) : undefined,
      description: row.description,
      active: row.active,
    };
  }

  toLineCharacteristic(row: typeof lineFeatures.$inferSelect): LineCharacteristic {
    return { lineId: row.lineId, includedOptionId: row.includedOptionId, showInCotizador: row.showInCotizador };
  }

  toLineExtra(row: typeof lineExtras.$inferSelect): LineExtra {
    return { lineId: row.lineId, extraId: row.extraId };
  }

  toExtra(row: typeof extras.$inferSelect): Extra {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      photo: row.photoKey ? this.publicPhoto(row.photoKey) : undefined,
      price: row.price,
      priceType: row.priceType,
      active: row.active,
    };
  }

  private publicPhoto(key: string | null): string {
    if (!key) return "/casa.png";
    if (/^https?:\/\//.test(key) || key.startsWith("/")) return key;
    return `${this.options.publicR2Url?.replace(/\/$/, "") ?? ""}/${key}`;
  }
}
