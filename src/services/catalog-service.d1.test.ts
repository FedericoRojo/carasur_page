import { beforeEach, describe, expect, it } from "vitest";

import { getCotizadorCatalog } from "@/data/catalog";
import { seedCatalog } from "@/data/seed";
import { calculateQuote } from "@/lib/cotizador/pricing";
import { cotizadorReducer, createInitialState } from "@/lib/cotizador/reducer";
import type { CotizadorAction } from "@/lib/cotizador/reducer";
import type { Catalog } from "@/lib/cotizador/types";
import {
  createExtra,
  setExtraActive,
  setLineActive,
  setOptionActive,
} from "@/services/admin-catalog-service";
import { getCatalogFromD1 } from "@/services/catalog-service";
import { resetCatalog } from "@/test/db";

function quoteFor(catalog: Catalog, ...actions: CotizadorAction[]) {
  const state = actions.reduce((current, action) => cotizadorReducer(catalog, current, action), createInitialState(catalog));
  return calculateQuote(catalog, state);
}

beforeEach(resetCatalog);

describe("catálogo público desde D1", () => {
  it("devuelve el catálogo activo y coincide con el seed", async () => {
    const catalog = await getCatalogFromD1(true);
    expect(catalog).not.toBeNull();
    expect(catalog!.lines.map((l) => l.id).sort()).toEqual(seedCatalog.lines.filter((l) => l.active).map((l) => l.id).sort());
    expect(catalog!.defaultLineId).toBe(seedCatalog.defaultLineId);
  });

  it("getCotizadorCatalog lee D1 (no el seed): refleja cambios hechos por el admin", async () => {
    const other = seedCatalog.lines.find((l) => l.id !== seedCatalog.defaultLineId && l.active)!;
    await setLineActive(other.id, false);

    const catalog = await getCotizadorCatalog();
    expect(catalog.lines.map((l) => l.id)).not.toContain(other.id);
  });

  it("oculta del cotizador las opciones y extras desactivados y sus relaciones", async () => {
    const relation = seedCatalog.lineCharacteristics[0];
    await setOptionActive(relation.includedOptionId, false);
    const extraRelation = seedCatalog.lineExtras[0];
    await setExtraActive(extraRelation.extraId, false);

    const catalog = (await getCatalogFromD1(true))!;
    expect(catalog.options.map((o) => o.id)).not.toContain(relation.includedOptionId);
    expect(catalog.lineCharacteristics.map((r) => r.includedOptionId)).not.toContain(relation.includedOptionId);
    expect(catalog.extras.map((e) => e.id)).not.toContain(extraRelation.extraId);
    expect(catalog.lineExtras.map((r) => r.extraId)).not.toContain(extraRelation.extraId);

    const admin = (await getCatalogFromD1(false))!;
    expect(admin.options.map((o) => o.id)).toContain(relation.includedOptionId);
  });
});

describe("precios con datos de D1", () => {
  it("D1 y seed cotizan exactamente igual (líneas, superficies, baños y extras)", async () => {
    const fromD1 = (await getCatalogFromD1(true))!;
    const scenarios: CotizadorAction[][] = [
      [],
      [{ type: "selectLine", lineId: "essence" }],
      [{ type: "selectLine", lineId: "select" }],
    ];
    for (const actions of scenarios) {
      const a = quoteFor(fromD1, ...actions);
      const b = quoteFor(seedCatalog, ...actions);
      expect(a.basePrice).toBe(b.basePrice);
      expect(a.total).toBe(b.total);
      expect(a.pricedExtras.map((e) => [e.extra.id, e.subtotal])).toEqual(b.pricedExtras.map((e) => [e.extra.id, e.subtotal]));
    }
  });

  it("extras opcionales nuevos (por m² y fijo) se suman al total según su tipo", async () => {
    const perM2 = await createExtra({ title: "Por m2", description: "d", price: 100, priceType: "per_m2", active: true });
    const fixed = await createExtra({ title: "Fijo", description: "d", price: 3_000, priceType: "fixed", active: true });
    const catalog = (await getCatalogFromD1(true))!;
    const baseline = quoteFor(catalog);
    const selected = quoteFor(
      catalog,
      { type: "toggleExtra", extraId: perM2.id, checked: true },
      { type: "toggleExtra", extraId: fixed.id, checked: true },
    );

    const priced = new Map(selected.pricedExtras.map((item) => [item.extra.id, item]));
    expect(priced.get(fixed.id)!.subtotal).toBe(3_000);
    const perM2Priced = priced.get(perM2.id)!;
    expect(perM2Priced.area).toBeGreaterThan(0);
    expect(perM2Priced.subtotal).toBe(100 * perM2Priced.area!);
    expect(selected.total! - baseline.total!).toBe(3_000 + perM2Priced.subtotal);
  });
});
