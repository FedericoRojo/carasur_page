import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";

import { seedCatalog } from "@/data/seed";
import { createCatalogDatabase } from "@/db/client";
import { seedCatalogDatabase } from "@/db/seed";
import { CatalogRepository } from "@/repositories/catalog-repository";
import { resetCatalog } from "@/test/db";

async function count(table: string): Promise<number> {
  const row = await env.DB.prepare(`SELECT COUNT(*) AS total FROM ${table}`).first<{ total: number }>();
  return row!.total;
}

describe("seed de D1", () => {
  beforeEach(resetCatalog);

  it("carga las mismas filas que seedCatalog", async () => {
    expect(await count("lines")).toBe(seedCatalog.lines.length);
    expect(await count("characteristics")).toBe(seedCatalog.characteristics.length);
    expect(await count("feature_options")).toBe(seedCatalog.options.length);
    expect(await count("extras")).toBe(seedCatalog.extras.length);
    expect(await count("line_features")).toBe(seedCatalog.lineCharacteristics.length);
    expect(await count("line_extras")).toBe(seedCatalog.lineExtras.length);
    expect(await count("cotizador_settings")).toBe(1);
  });

  it("es idempotente", async () => {
    await seedCatalogDatabase();
    expect(await count("lines")).toBe(seedCatalog.lines.length);
    expect(await count("line_features")).toBe(seedCatalog.lineCharacteristics.length);
  });

  it("el catálogo leído desde D1 coincide con el seed (precios, relaciones y configuración)", async () => {
    const repo = new CatalogRepository(createCatalogDatabase(env.DB));
    const catalog = await repo.getCatalog(false);

    const byId = <T extends { id: string }>(items: T[]) => [...items].sort((a, b) => a.id.localeCompare(b.id));
    expect(byId(catalog.lines)).toEqual(byId(seedCatalog.lines));
    expect(byId(catalog.characteristics)).toEqual(byId(seedCatalog.characteristics));
    expect(byId(catalog.options)).toEqual(byId(seedCatalog.options));
    expect(byId(catalog.extras)).toEqual(byId(seedCatalog.extras));
    expect(catalog.defaultLineId).toBe(seedCatalog.defaultLineId);
    expect(catalog.surfaceConfig).toEqual(seedCatalog.surfaceConfig);

    const key = (r: { lineId: string }) => JSON.stringify(r);
    expect(catalog.lineCharacteristics.map(key).sort()).toEqual(seedCatalog.lineCharacteristics.map(key).sort());
    expect(catalog.lineExtras.map(key).sort()).toEqual(seedCatalog.lineExtras.map(key).sort());
  });
});
