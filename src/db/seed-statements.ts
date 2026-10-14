// Sin dependencias de Cloudflare ni alias `@/`: lo importa también scripts/generate-seed-sql.mjs (Node).
import { gallerySeed } from "../data/gallery-seed.ts";
import { seedCatalog } from "../data/seed.ts";

export interface SeedStatement {
  sql: string;
  params: Array<string | number | null>;
}

/**
 * Sentencias del seed inicial a partir de `src/data/seed.ts`. Todas son `INSERT OR IGNORE`:
 * correr el seed de nuevo nunca pisa lo que el admin ya editó (incluida la configuración).
 */
export function buildSeedStatements(now: string = new Date().toISOString()): SeedStatement[] {
  const flag = (value: boolean) => (value ? 1 : 0);

  return [
    ...seedCatalog.lines.map((line) => ({
      sql: "INSERT OR IGNORE INTO lines (id, name, slug, price_per_m2, photo_key, description, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      params: [line.id, line.name, line.slug, line.pricePerDimension, line.photo ?? null, line.description, flag(line.active), now, now],
    })),
    ...seedCatalog.characteristics.map((item) => ({
      sql: "INSERT OR IGNORE INTO characteristics (id, title, description, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
      params: [item.id, item.title, item.description, flag(item.active), now, now],
    })),
    ...seedCatalog.options.map((item) => ({
      sql: "INSERT OR IGNORE INTO feature_options (id, characteristic_id, title, photo_key, description, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      params: [item.id, item.characteristicId, item.title, item.photo ?? null, item.description, flag(item.active), now, now],
    })),
    ...seedCatalog.extras.map((item) => ({
      sql: "INSERT OR IGNORE INTO extras (id, title, description, photo_key, price, price_type, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      params: [item.id, item.title, item.description, item.photo ?? null, item.price, item.priceType, flag(item.active), now, now],
    })),
    ...seedCatalog.lineCharacteristics.map((item) => {
      const option = seedCatalog.options.find((candidate) => candidate.id === item.includedOptionId);
      if (!option) throw new Error(`La opción ${item.includedOptionId} no existe.`);
      return {
        sql: "INSERT OR IGNORE INTO line_features (line_id, characteristic_id, included_option_id, show_in_cotizador, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
        params: [item.lineId, option.characteristicId, item.includedOptionId, flag(item.showInCotizador), now, now],
      };
    }),
    ...seedCatalog.lineExtras.map((item) => ({
      sql: "INSERT OR IGNORE INTO line_extras (line_id, extra_id, created_at) VALUES (?, ?, ?)",
      params: [item.lineId, item.extraId, now],
    })),
    {
      sql: "INSERT OR IGNORE INTO cotizador_settings (id, default_line_id, min_value, increment, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
      params: ["default", seedCatalog.defaultLineId, seedCatalog.surfaceConfig.minValue, seedCatalog.surfaceConfig.increment, now, now],
    },
    ...gallerySeed.map((item, index) => ({
      sql: "INSERT OR IGNORE INTO gallery_items (id, kind, title, description, area_m2, photo_key, sort_order, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)",
      params: [item.id, item.kind, item.title, item.description, item.areaM2, item.photoKey, index, now, now],
    })),
  ];
}
